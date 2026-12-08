"use client";

import { useEffect, useState } from "react";
import { sessionTitle, type Erreur, type SessionConfig } from "@/lib/prompts";
import { prep as fetchPrep, type Prep as PrepData } from "@/lib/client/api";
import { erreursDe, listSessions } from "@/lib/client/db";
import { speak, stopSpeaking } from "@/lib/client/tts";
import type { AppSettings } from "./Settings";

// Préparation facultative de 3 minutes avant une session.
export default function Prep({
  cfg,
  settings,
  onStart,
  onBack,
}: {
  cfg: SessionConfig;
  settings: AppSettings;
  onStart: () => void;
  onBack: () => void;
}) {
  const [data, setData] = useState<PrepData | null>(null);
  const [error, setError] = useState("");
  const [mesErreurs, setMesErreurs] = useState<Erreur[]>([]);
  const [left, setLeft] = useState(180);
  const [hideFr, setHideFr] = useState(false);
  const [shown, setShown] = useState<Set<string>>(new Set());

  const tts = { voiceURI: settings.voiceURI, rate: settings.rate };
  const say = (t: string) => {
    stopSpeaking();
    speak(t, tts, 0.9);
  };

  useEffect(() => {
    fetchPrep(cfg).then(setData).catch((e) => setError((e as Error).message));
    listSessions()
      .then((s) => setMesErreurs(erreursDe(s, 3)))
      .catch(() => {});
    const t = setInterval(() => setLeft((x) => Math.max(0, x - 1)), 1000);
    return () => {
      clearInterval(t);
      stopSpeaking();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const mm = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;

  const Pair = ({ es, fr }: { es: string; fr: string }) => (
    <div className="pair" onClick={() => setShown(new Set(shown).add(es))}>
      <button className="say" onClick={(e) => { e.stopPropagation(); say(es); }}>
        {es} 🔊
      </button>
      <span className={"fr" + (hideFr && !shown.has(es) ? " hidden-fr" : "")}>{fr}</span>
    </div>
  );

  return (
    <main className="screen prep">
      <header className="top">
        <button className="icon" aria-label="Retour" onClick={onBack}>
          ←
        </button>
        <h1 className="small-title">Préparation · {sessionTitle(cfg)}</h1>
        <span className={"timer" + (left === 0 ? " done" : "")}>{mm}</span>
      </header>

      {!data && !error && <p className="muted">Préparation de ta fiche…</p>}
      {error && <p className="error">{error} Tu peux commencer directement.</p>}

      {data && (
        <>
          <p className="conseil">{data.objectif}</p>

          <div className="prep-head">
            <h2>Vocabulaire clé</h2>
            <label className="mini-toggle">
              <input type="checkbox" checked={hideFr} onChange={(e) => { setHideFr(e.target.checked); setShown(new Set()); }} />
              Me tester
            </label>
          </div>
          <div className="pairs">
            {data.vocabulaire.map((v) => (
              <Pair key={v.es} {...v} />
            ))}
          </div>

          <h2>Phrases prêtes à l&apos;emploi</h2>
          <p className="muted small">Écoute-les et répète-les à voix haute.</p>
          <div className="pairs">
            {data.phrases.map((v) => (
              <Pair key={v.es} {...v} />
            ))}
          </div>

          <h2>Le piège à éviter</h2>
          <p className="card">{data.piege}</p>

          {mesErreurs.length > 0 && (
            <>
              <h2>Tes erreurs récentes</h2>
              {mesErreurs.map((e, i) => (
                <div key={i} className="card">
                  <span className="wrong">{e.dit}</span> →{" "}
                  <button className="say" onClick={() => say(e.correct)}>
                    {e.correct} 🔊
                  </button>
                </div>
              ))}
            </>
          )}

          <h2>Échauffement</h2>
          <div className="card">
            <button className="say" onClick={() => say(data.echauffement)}>
              {data.echauffement} 🔊
            </button>
            <p className="muted small">Réponds à voix haute en 2 ou 3 phrases, pour toi.</p>
          </div>
        </>
      )}

      <div className="prep-actions">
        <button className="primary" onClick={onStart}>
          {data ? "C'est parti" : "Commencer sans préparation"}
        </button>
        {data && (
          <button className="secondary" onClick={onStart}>
            Passer
          </button>
        )}
      </div>
    </main>
  );
}
