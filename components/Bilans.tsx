"use client";

import { useEffect, useState } from "react";
import { deleteSession, erreursDe, listSessions, type SavedSession } from "@/lib/client/db";
import type { SessionConfig } from "@/lib/prompts";

function fmtDate(iso: string) {
  return new Date(iso).toLocaleString("fr-FR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}

export default function Bilans({
  onBack,
  onOpen,
  onStart,
}: {
  onBack: () => void;
  onOpen: (s: SavedSession) => void;
  onStart: (c: SessionConfig) => void;
}) {
  const [sessions, setSessions] = useState<SavedSession[] | null>(null);

  useEffect(() => {
    listSessions().then(setSessions).catch(() => setSessions([]));
  }, []);

  const withBilan = (sessions ?? []).filter((s) => s.bilan);
  const avg = withBilan.length ? withBilan.slice(0, 5).reduce((a, s) => a + (s.bilan?.fluidite ?? 0), 0) / Math.min(5, withBilan.length) : 0;

  return (
    <main className="screen">
      <header className="top">
        <button className="icon" aria-label="Retour" onClick={onBack}>
          ←
        </button>
        <h1>Bilans</h1>
        <span className="icon" />
      </header>
      {sessions && sessions.length > 0 && (
        <p className="muted">
          {sessions.length} session(s){withBilan.length ? ` · fluidité moyenne (5 dernières) : ${avg.toFixed(1)}/10` : ""}
        </p>
      )}
      {sessions && sessions.length === 0 && <p className="muted">Aucune session pour l&apos;instant.</p>}
      {(() => {
        const errs = erreursDe(sessions ?? []);
        return errs.length > 0 ? (
          <button className="primary" onClick={() => onStart({ mode: "revision", erreurs: errs })}>
            Exercices sur mes {errs.length} erreurs récentes
          </button>
        ) : null;
      })()}
      <div className="list">
        {(sessions ?? []).map((s) => (
          <div key={s.id} className="row session-row">
            <button className="row-main" onClick={() => onOpen(s)}>
              <b>{s.title}</b>
              <small>
                {fmtDate(s.date)} · {s.messages.filter((m) => m.role === "user").length} répliques
              </small>
            </button>
            <span className="score">{s.bilan ? `${s.bilan.fluidite}/10` : "—"}</span>
            <button
              className="icon del"
              aria-label="Supprimer"
              onClick={async () => {
                if (!confirm("Supprimer cette session ?")) return;
                await deleteSession(s.id);
                setSessions((sessions ?? []).filter((x) => x.id !== s.id));
              }}
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </main>
  );
}

export function BilanView({
  session,
  onBack,
  onStart,
}: {
  session: SavedSession;
  onBack: () => void;
  onStart: (c: SessionConfig) => void;
}) {
  const b = session.bilan;
  const errs = erreursDe([session]);
  const [showChat, setShowChat] = useState(false);
  return (
    <main className="screen">
      <header className="top">
        <button className="icon" aria-label="Retour" onClick={onBack}>
          ←
        </button>
        <h1 className="small-title">{session.title}</h1>
        <span className="icon" />
      </header>
      {!b ? (
        <p className="muted">Pas de bilan pour cette session.</p>
      ) : (
        <>
          <div className="score-big">
            Fluidité <b>{b.fluidite}/10</b>
          </div>
          <p className="conseil">{b.conseil}</p>
          {errs.length > 0 && (
            <button className="primary" onClick={() => onStart({ mode: "revision", erreurs: errs })}>
              Travailler ces {errs.length} erreurs maintenant
            </button>
          )}

          <h2>Erreurs principales</h2>
          {b.erreurs.length === 0 && <p className="muted">Rien de notable.</p>}
          {b.erreurs.map((e, i) => (
            <div key={i} className="card">
              <p className="wrong">{e.dit}</p>
              <p className="right">{e.correct}</p>
              <p className="rule">{e.regle}</p>
            </div>
          ))}

          <h2>Subjonctif</h2>
          {b.subjonctif.reussis.map((s, i) => (
            <p key={"r" + i} className="right">
              ✓ {s}
            </p>
          ))}
          {b.subjonctif.rates.map((s, i) => (
            <div key={"x" + i} className="card">
              <p className="wrong">{s.dit}</p>
              <p className="right">{s.correct}</p>
            </div>
          ))}
          {b.subjonctif.occasions.map((s, i) => (
            <p key={"o" + i} className="muted">
              Occasion manquée : {s}
            </p>
          ))}
          {!b.subjonctif.reussis.length && !b.subjonctif.rates.length && !b.subjonctif.occasions.length && (
            <p className="muted">Pas de subjonctif dans cette session.</p>
          )}

          <h2>À retenir</h2>
          {b.expressions.map((e, i) => (
            <p key={i} className="expr">
              <b>{e.es}</b> — {e.fr}
            </p>
          ))}
        </>
      )}
      <button className="secondary" onClick={() => setShowChat(!showChat)}>
        {showChat ? "Masquer" : "Revoir"} la conversation
      </button>
      {showChat && (
        <div className="chat static">
          {session.messages.map((m, i) => (
            <div key={i} className={`bubble ${m.role}`}>
              {m.content}
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
