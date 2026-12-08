"use client";

import { useEffect, useState } from "react";
import type { ExprItem } from "@/lib/expr/items";
import {
  EXPR_LEVELS,
  EXPR_ROUND,
  exprStars,
  loadExprProgress,
  nextItem,
  options,
  PROMPTS,
  saveExprBest,
  spoken,
  type ExprLevel,
} from "@/lib/expr/game";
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

export function ExprHome({ onBack, onPlay }: { onBack: () => void; onPlay: (l: ExprLevel) => void }) {
  const [progress, setProgress] = useState<Record<string, number>>({});
  useEffect(() => setProgress(loadExprProgress()), []);
  const next = EXPR_LEVELS.find((l) => exprStars(progress[l.id]) < 2) ?? EXPR_LEVELS[EXPR_LEVELS.length - 1];

  return (
    <main className="screen">
      <header className="top">
        <button className="icon" aria-label="Retour" onClick={onBack}>
          ←
        </button>
        <h1>Expressions</h1>
        <span className="icon" />
      </header>
      <p className="muted small">
        Parler comme un Espagnol : expressions imagées, tournures du quotidien et du rendez-vous, pièges des faux amis. 10 questions par partie,
        de plus en plus difficiles quand tu enchaînes.
      </p>
      <div className="list">
        {EXPR_LEVELS.map((l, i) => (
          <button key={l.id} className={"row level" + (l.id === next.id ? " next" : "")} onClick={() => onPlay(l)}>
            <span>
              <b>
                {i + 1}. {l.titre}
              </b>
              <small>{l.desc}</small>
            </span>
            <span className="level-right">
              <Stars n={exprStars(progress[l.id])} />
              {progress[l.id] != null && (
                <small>
                  {progress[l.id]}/{EXPR_ROUND}
                </small>
              )}
              {l.id === next.id && <small className="next-tag">conseillé</small>}
            </span>
          </button>
        ))}
      </div>
    </main>
  );
}

type Res = { item: ExprItem; ok: boolean; chosen: string };

export function ExprGame({
  level,
  settings,
  onBack,
  onNext,
}: {
  level: ExprLevel;
  settings: AppSettings;
  onBack: () => void;
  onNext: (l: ExprLevel) => void;
}) {
  const [used] = useState(() => new Set<string>());
  const [item, setItem] = useState<ExprItem>(() => {
    const i = nextItem(level, 0, used);
    used.add(i.q);
    return i;
  });
  const [opts, setOpts] = useState<string[]>(() => options(item));
  const [chosen, setChosen] = useState<string | null>(null);
  const [count, setCount] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  const [results, setResults] = useState<Res[]>([]);
  const [retry, setRetry] = useState<ExprItem[]>([]);
  const [isRetry, setIsRetry] = useState(false);
  const [done, setDone] = useState(false);

  const tts = { voiceURI: settings.voiceURI, rate: settings.rate };
  useEffect(() => () => stopSpeaking(), []);

  const choose = (o: string) => {
    if (chosen) return;
    setChosen(o);
    const ok = o === item.a;
    if (!isRetry) {
      setResults((r) => [...r, { item, ok, chosen: o }]);
      if (ok) setScore((s) => s + 1);
      else setRetry((r) => [...r, item]);
    }
    if (ok) {
      setStreak((s) => {
        setBest((b) => Math.max(b, s + 1));
        return s + 1;
      });
    } else setStreak(0);
    stopSpeaking();
    speak(spoken(item), tts, 0.95);
  };

  const show = (i: ExprItem) => {
    setItem(i);
    setOpts(options(i));
    setChosen(null);
  };

  const next = () => {
    const n = isRetry ? count : count + 1;
    if (!isRetry) setCount(n);
    if (n < EXPR_ROUND) {
      const i = nextItem(level, streak, used);
      used.add(i.q);
      return show(i);
    }
    const pending = isRetry ? retry.slice(1) : retry;
    if (isRetry) setRetry(pending);
    if (pending.length) {
      setIsRetry(true);
      return show(pending[0]);
    }
    saveExprBest(level.id, score);
    setDone(true);
  };

  const nextL = EXPR_LEVELS[EXPR_LEVELS.findIndex((l) => l.id === level.id) + 1];

  if (done) {
    const mistakes = results.filter((r) => !r.ok);
    const n = exprStars(score);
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
            {score}/{EXPR_ROUND}
          </b>
          <div>
            <Stars n={n} />
          </div>
          <small className="muted">Meilleure série : {best}</small>
        </div>
        <p className="conseil">
          {n === 3 ? "Excellent. Passe au niveau suivant." : n === 2 ? "Bien. Rejoue pour découvrir d'autres expressions." : "Rejoue ce niveau : les expressions ratées vont revenir."}
        </p>
        {mistakes.length > 0 && <h2>À retenir</h2>}
        {mistakes.map((r, i) => (
          <div key={i} className="card">
            <p className="muted small">{r.item.q}</p>
            <button className="say" onClick={() => speak(spoken(r.item), tts, 0.9)}>
              {r.item.t === "sens" ? `${r.item.q} = ${r.item.a}` : r.item.t === "fill" ? r.item.q.replace("___", r.item.a) : r.item.a} 🔊
            </button>
            <p className="rule">{r.item.x}</p>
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

  const isSpanishPrompt = item.t === "sens" || item.t === "fill";
  const ok = chosen === item.a;

  return (
    <main className="screen game">
      <header className="top">
        <button className="icon" aria-label="Retour" onClick={onBack}>
          ←
        </button>
        <h1 className="small-title">{level.titre}</h1>
        <span className="timer">{isRetry ? "révision" : `${Math.min(count + 1, EXPR_ROUND)}/${EXPR_ROUND}`}</span>
      </header>
      <div className="bar">
        <div style={{ width: `${(count / EXPR_ROUND) * 100}%` }} />
      </div>
      <div className="game-stats">
        <span>Score {score}</span>
        <span className={streak >= 3 ? "hot" : ""}>
          Série {streak}
          {streak >= 3 ? " 🔥" : ""}
        </span>
      </div>

      <div className="qcard">
        <div className="tense">{PROMPTS[item.t]}</div>
        <p className={"sentence" + (isSpanishPrompt ? " es" : "")}>
          {item.t === "fill" ? (
            <>
              {item.q.split("___")[0]}
              <span className="blank">{chosen ? item.a : "____"}</span>
              {item.q.split("___")[1]}
            </>
          ) : isSpanishPrompt ? (
            item.q
          ) : (
            `« ${item.q} »`
          )}
        </p>
        {isRetry && <p className="muted small">Erreur à revoir</p>}
      </div>

      <div className="opts">
        {opts.map((o) => (
          <button
            key={o}
            className={"opt" + (chosen ? (o === item.a ? " right-opt" : o === chosen ? " wrong-opt" : " dim") : "")}
            onClick={() => choose(o)}
            disabled={!!chosen}
          >
            {o}
          </button>
        ))}
      </div>

      {chosen && (
        <div className={"feedback " + (ok ? "fb-ok" : "fb-wrong")}>
          <p className="fb-title">{ok ? "✓ ¡Eso es!" : "✗ Pas tout à fait"}</p>
          <p className="rule">{item.x}</p>
          <button className="say" onClick={() => speak(spoken(item), tts, 0.9)}>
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
