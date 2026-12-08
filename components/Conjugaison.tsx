"use client";

import { useEffect, useRef, useState } from "react";
import { LEVELS, type Level } from "@/lib/conj/levels";
import { check } from "@/lib/conj/engine";
import {
  formQuestion,
  loadProgress,
  nextLevel,
  ROUND,
  saveBest,
  sentenceDeck,
  stars,
  tenseLabel,
  type Question,
} from "@/lib/conj/game";
import { speak, stopSpeaking } from "@/lib/client/tts";
import type { AppSettings } from "./Settings";

const Stars = ({ n }: { n: number }) => (
  <span className="stars">
    {[0, 1, 2].map((i) => (
      <span key={i} className={i < n ? "on" : ""}>
        ★
      </span>
    ))}
  </span>
);

export function ConjHome({
  onBack,
  onPlay,
  onOral,
}: {
  onBack: () => void;
  onPlay: (l: Level) => void;
  onOral: () => void;
}) {
  const [progress, setProgress] = useState<Record<string, number>>({});
  useEffect(() => setProgress(loadProgress()), []);

  const Track = ({ track, title, sub }: { track: "conj" | "subj"; title: string; sub: string }) => {
    const next = nextLevel(track);
    return (
      <>
        <h2>{title}</h2>
        <p className="muted small">{sub}</p>
        <div className="list">
          {LEVELS.filter((l) => l.track === track).map((l, i) => (
            <button key={l.id} className={"row level" + (l.id === next.id ? " next" : "")} onClick={() => onPlay(l)}>
              <span>
                <b>
                  {i + 1}. {l.titre}
                </b>
                <small>{l.desc}</small>
              </span>
              <span className="level-right">
                <Stars n={stars(progress[l.id])} />
                {progress[l.id] != null && <small>{progress[l.id]}/{ROUND}</small>}
                {l.id === next.id && <small className="next-tag">conseillé</small>}
              </span>
            </button>
          ))}
        </div>
      </>
    );
  };

  return (
    <main className="screen">
      <header className="top">
        <button className="icon" aria-label="Retour" onClick={onBack}>
          ←
        </button>
        <h1>Conjugaison</h1>
        <span className="icon" />
      </header>
      <Track track="conj" title="Tous les temps" sub="Du présent au plus-que-parfait. Les verbes se corsent à mesure que tu enchaînes les bonnes réponses." />
      <Track track="subj" title="Spécial subjonctif" sub="Les formes, puis le vrai défi : choisir entre subjonctif et indicatif dans des phrases de vente." />
      <h2>Subjonctif à l&apos;oral</h2>
      <button className="secondary" onClick={onOral}>
        Drills avec Sofía ou conversation avec un prospect
      </button>
    </main>
  );
}

type Result = { q: Question; status: "ok" | "accent" | "wrong"; given: string };

const ACCENTS = ["á", "é", "í", "ó", "ú", "ñ", "ü"];

export function ConjGame({
  level,
  settings,
  onBack,
  onNext,
}: {
  level: Level;
  settings: AppSettings;
  onBack: () => void;
  onNext: (l: Level) => void;
}) {
  const isSentences = !!level.sentences;
  const [deck] = useState<Question[]>(() => (isSentences ? sentenceDeck(level) : []));
  const [q, setQ] = useState<Question>(() => (isSentences ? deck[0] : formQuestion(level, 0)));
  const [count, setCount] = useState(0); // questions comptées (premier passage)
  const [retry, setRetry] = useState<Question[]>([]); // erreurs à revoir en fin de partie
  const [isRetry, setIsRetry] = useState(false);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  const [score, setScore] = useState(0);
  const [input, setInput] = useState("");
  const [fb, setFb] = useState<Result | null>(null);
  const [results, setResults] = useState<Result[]>([]);
  const [done, setDone] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const tts = { voiceURI: settings.voiceURI, rate: settings.rate };
  useEffect(() => () => stopSpeaking(), []);
  useEffect(() => {
    if (!fb) inputRef.current?.focus();
  }, [q, fb]);

  const fullAnswer = (qq: Question, form: string) =>
    qq.sentence ? qq.sentence.replace(/\s*\([^)]*\)/, "").replace("___", form) : `${qq.pronoun} ${form}`;

  const submit = () => {
    if (fb || !input.trim()) return;
    const status = check(input, q.accepted);
    const r: Result = { q, status, given: input.trim() };
    setFb(r);
    if (!isRetry) {
      setResults((x) => [...x, r]);
      if (status !== "wrong") setScore((s) => s + 1);
    }
    if (status === "wrong") {
      setStreak(0);
      if (!isRetry) setRetry((x) => [...x, q]);
    } else {
      setStreak((s) => {
        setBest((b) => Math.max(b, s + 1));
        return s + 1;
      });
    }
    stopSpeaking();
    speak(fullAnswer(q, q.accepted[0]), tts, 0.95);
  };

  const next = () => {
    setFb(null);
    setInput("");
    const n = isRetry ? count : count + 1;
    if (!isRetry) setCount(n);
    if (n < ROUND) {
      setQ(isSentences ? deck[n % deck.length] : formQuestion(level, streak, q.inf));
      return;
    }
    // Fin du tour : on repasse les erreurs une fois (sans changer le score).
    const pending = isRetry ? retry.slice(1) : retry;
    if (isRetry) setRetry(pending);
    if (pending.length) {
      setIsRetry(true);
      setQ(pending[0]);
      return;
    }
    saveBest(level.id, score);
    setDone(true);
  };

  const levelsOfTrack = LEVELS.filter((l) => l.track === level.track);
  const nextL = levelsOfTrack[levelsOfTrack.findIndex((l) => l.id === level.id) + 1];

  if (done) {
    const mistakes = results.filter((r) => r.status === "wrong");
    const n = stars(score);
    return (
      <main className="screen">
        <header className="top">
          <button className="icon" aria-label="Retour" onClick={onBack}>
            ←
          </button>
          <h1 className="small-title">{level.titre}</h1>
          <span className="icon" />
        </header>
        <div className="score-big">
          <b>
            {score}/{ROUND}
          </b>
          <div>
            <Stars n={n} />
          </div>
          <small className="muted">Meilleure série : {best}</small>
        </div>
        <p className="conseil">
          {n === 3
            ? "Excellent. Passe au niveau suivant."
            : n === 2
              ? "Solide. Encore une partie pour viser les 3 étoiles, ou passe à la suite."
              : "Refais ce niveau : les erreurs ci-dessous vont revenir."}
        </p>
        {mistakes.length > 0 && <h2>À retenir</h2>}
        {mistakes.map((r, i) => (
          <div key={i} className="card">
            <p className="muted small">
              {tenseLabel(r.q.tense)} · {r.q.inf}
            </p>
            <p>
              <span className="wrong">{r.given}</span> →{" "}
              <button className="say" onClick={() => speak(fullAnswer(r.q, r.q.accepted[0]), tts, 0.9)}>
                {fullAnswer(r.q, r.q.accepted[0])} 🔊
              </button>
            </p>
            {r.q.explain && <p className="rule">{r.q.explain}</p>}
          </div>
        ))}
        <div className="prep-actions">
          <button className="secondary" onClick={() => onNext(level)}>
            Rejouer
          </button>
          {nextL && (
            <button className="primary" onClick={() => onNext(nextL)}>
              Niveau suivant
            </button>
          )}
        </div>
      </main>
    );
  }

  const progressPct = Math.min(100, (count / ROUND) * 100);

  return (
    <main className="screen game">
      <header className="top">
        <button className="icon" aria-label="Retour" onClick={onBack}>
          ←
        </button>
        <h1 className="small-title">{level.titre}</h1>
        <span className="timer">{isRetry ? "révision" : `${Math.min(count + 1, ROUND)}/${ROUND}`}</span>
      </header>
      <div className="bar">
        <div style={{ width: `${progressPct}%` }} />
      </div>
      <div className="game-stats">
        <span>Score {score}</span>
        <span className={streak >= 3 ? "hot" : ""}>Série {streak}{streak >= 3 ? " 🔥" : ""}</span>
      </div>

      <div className="qcard">
        <div className="tense">{q.sentence && !fb ? "À toi de trouver le temps et le mode" : tenseLabel(q.tense)}</div>
        {q.sentence ? (
          <p className="sentence">
            {q.sentence.split("___")[0]}
            <span className="blank">{fb ? q.accepted[0] : "____"}</span>
            {q.sentence.split("___")[1]}
          </p>
        ) : (
          <p className="pron">{q.pronoun} …</p>
        )}
        <p className="verb">
          {q.inf} <span className="muted">({q.fr})</span>
        </p>
        {isRetry && <p className="muted small">Erreur à revoir</p>}
      </div>

      {!fb ? (
        <form
          className="answer"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ta réponse"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
          />
          <div className="accents">
            {ACCENTS.map((a) => (
              <button
                type="button"
                key={a}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  setInput((x) => x + a);
                  inputRef.current?.focus();
                }}
              >
                {a}
              </button>
            ))}
          </div>
          <button className="primary" disabled={!input.trim()}>
            Valider
          </button>
        </form>
      ) : (
        <div className={"feedback fb-" + fb.status}>
          <p className="fb-title">
            {fb.status === "ok" ? "✓ Correct" : fb.status === "accent" ? "✓ Correct, attention à l'accent" : "✗ Pas tout à fait"}
          </p>
          {fb.status !== "ok" && (
            <p>
              {fb.status === "wrong" && (
                <>
                  <span className="wrong">{fb.given}</span> →{" "}
                </>
              )}
              <b>{q.accepted[0]}</b>
              {q.accepted.length > 1 && <span className="muted"> (ou {q.accepted.slice(1).join(", ")})</span>}
            </p>
          )}
          {(fb.status !== "ok" || q.sentence) && q.explain && <p className="rule">{q.explain}</p>}
          <button className="say" onClick={() => speak(fullAnswer(q, q.accepted[0]), tts, 0.9)}>
            Réécouter 🔊
          </button>
          <button className="primary" autoFocus onClick={next}>
            Suivant
          </button>
        </div>
      )}
    </main>
  );
}
