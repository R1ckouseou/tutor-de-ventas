"use client";

import { useEffect, useState } from "react";
import type { SessionConfig } from "@/lib/prompts";
import { THEMES } from "@/lib/prompts";
import { PROSPECTS } from "@/lib/content/prospects";
import { PHASES, PHASE_COMPLETE } from "@/lib/content/tunnel";
import { getCode } from "@/lib/client/api";
import { unlockSpeech } from "@/lib/client/tts";
import { getOngoing, saveSession, type SavedSession } from "@/lib/client/db";
import Session from "./Session";
import Prep from "./Prep";
import { ConjGame, ConjHome } from "./Conjugaison";
import { ExprGame, ExprHome } from "./Expressions";
import type { ExprLevel } from "@/lib/expr/game";
import type { Level } from "@/lib/conj/levels";
import Bilans, { BilanView } from "./Bilans";
import Settings, { loadSettings, type AppSettings } from "./Settings";

type Screen =
  | { name: "home" }
  | { name: "smalltalk" }
  | { name: "rdv" }
  | { name: "subj" }
  | { name: "session"; cfg: SessionConfig; resume?: SavedSession }
  | { name: "prep"; cfg: SessionConfig }
  | { name: "conj" }
  | { name: "expr" }
  | { name: "exprGame"; level: ExprLevel; n: number }
  | { name: "game"; level: Level; n: number }
  | { name: "bilans" }
  | { name: "bilan"; session: SavedSession }
  | { name: "settings" };

export default function App() {
  const [screen, setScreen] = useState<Screen>({ name: "home" });
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [hasCode, setHasCode] = useState(true);
  const [ongoing, setOngoing] = useState<SavedSession | null>(null);

  const refreshOngoing = () => getOngoing().then(setOngoing).catch(() => setOngoing(null));

  useEffect(() => {
    setSettings(loadSettings());
    setHasCode(!!getCode());
    refreshOngoing();
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);

  const go = (s: Screen) => {
    window.scrollTo(0, 0);
    setScreen(s);
  };
  const start = (cfg: SessionConfig) => {
    unlockSpeech(); // geste utilisateur : débloque la voix sur iOS
    if (settings?.prep && cfg.mode !== "revision") go({ name: "prep", cfg });
    else go({ name: "session", cfg });
  };
  const home = () => {
    setHasCode(!!getCode());
    refreshOngoing();
    go({ name: "home" });
  };

  if (!settings) return null;

  switch (screen.name) {
    case "expr":
      return (
        <ExprHome
          onBack={home}
          onPlay={(level) => {
            unlockSpeech();
            go({ name: "exprGame", level, n: Date.now() });
          }}
        />
      );
    case "exprGame":
      return (
        <ExprGame
          key={screen.n}
          level={screen.level}
          settings={settings}
          onBack={() => go({ name: "expr" })}
          onNext={(level) => go({ name: "exprGame", level, n: Date.now() })}
        />
      );
    case "conj":
      return (
        <ConjHome
          onBack={home}
          onPlay={(level) => {
            unlockSpeech();
            go({ name: "game", level, n: Date.now() });
          }}
          onOral={() => go({ name: "subj" })}
        />
      );
    case "game":
      return (
        <ConjGame
          key={screen.n}
          level={screen.level}
          settings={settings}
          onBack={() => go({ name: "conj" })}
          onNext={(level) => go({ name: "game", level, n: Date.now() })}
        />
      );
    case "prep":
      return (
        <Prep
          cfg={screen.cfg}
          settings={settings}
          onBack={home}
          onStart={() => {
            unlockSpeech();
            go({ name: "session", cfg: screen.cfg });
          }}
        />
      );
    case "session":
      return (
        <Session
          key={screen.resume?.id ?? "new"}
          cfg={screen.cfg}
          resume={screen.resume}
          settings={settings}
          onExit={home}
          onBilan={(s) => go({ name: "bilan", session: s })}
        />
      );
    case "bilans":
      return <Bilans onBack={home} onOpen={(s) => go({ name: "bilan", session: s })} onStart={start} />;
    case "bilan":
      return <BilanView session={screen.session} onBack={() => go({ name: "bilans" })} onStart={start} />;
    case "settings":
      return <Settings settings={settings} onChange={setSettings} onBack={home} />;
    case "smalltalk":
      return <SmallTalkSetup onBack={home} onStart={start} />;
    case "rdv":
      return <RdvSetup onBack={home} onStart={start} />;
    case "subj":
      return <SubjSetup onBack={() => go({ name: "conj" })} onStart={start} />;
  }

  return (
    <main className="screen">
      <header className="top">
        <h1>Tutor de ventas</h1>
        <button className="icon" aria-label="Réglages" onClick={() => go({ name: "settings" })}>
          ⚙
        </button>
      </header>
      {!hasCode && (
        <p className="banner" onClick={() => go({ name: "settings" })}>
          Entre ton code d&apos;accès dans les réglages avant la première session.
        </p>
      )}
      {ongoing && (
        <div className="resume">
          <button
            className="resume-main"
            onClick={() => {
              unlockSpeech();
              go({ name: "session", cfg: ongoing.cfg, resume: ongoing });
            }}
          >
            <b>Reprendre la session interrompue</b>
            <small>
              {ongoing.title} · {ongoing.messages.filter((m) => m.role === "user").length} répliques
            </small>
          </button>
          <button
            className="icon"
            aria-label="Ignorer"
            onClick={async () => {
              await saveSession({ ...ongoing, ongoing: false });
              setOngoing(null);
            }}
          >
            ×
          </button>
        </div>
      )}
      <div className="grid">
        <button className="big c1" onClick={() => go({ name: "smalltalk" })}>
          <span className="big-t">Small talk</span>
          <span className="big-s">Quotidien, prise de contact, appel à froid</span>
        </button>
        <button className="big c2" onClick={() => go({ name: "rdv" })}>
          <span className="big-t">Rendez-vous</span>
          <span className="big-s">Ton tunnel, phase par phase, 6 prospects</span>
        </button>
        <button className="big c3" onClick={() => go({ name: "conj" })}>
          <span className="big-t">Conjugaison</span>
          <span className="big-s">Jeu à niveaux, spécial subjonctif</span>
        </button>
        <button className="big c5" onClick={() => go({ name: "expr" })}>
          <span className="big-t">Expressions</span>
          <span className="big-s">Parler naturel, idiomes, faux amis</span>
        </button>
        <button className="big c4" onClick={() => go({ name: "bilans" })}>
          <span className="big-t">Bilans</span>
          <span className="big-s">Tes erreurs et exercices ciblés</span>
        </button>
      </div>
    </main>
  );
}

function Back({ onBack, title }: { onBack: () => void; title: string }) {
  return (
    <header className="top">
      <button className="icon" aria-label="Retour" onClick={onBack}>
        ←
      </button>
      <h1>{title}</h1>
      <span className="icon" />
    </header>
  );
}

function SmallTalkSetup({ onBack, onStart }: { onBack: () => void; onStart: (c: SessionConfig) => void }) {
  return (
    <main className="screen">
      <Back onBack={onBack} title="Small talk" />
      <div className="list">
        {THEMES.map((t) => (
          <button key={t.id} className="row" onClick={() => onStart({ mode: "smalltalk", theme: t.id })}>
            {t.label}
          </button>
        ))}
      </div>
    </main>
  );
}

function ProspectPicker({ value, onPick }: { value: number; onPick: (id: number) => void }) {
  return (
    <div className="list">
      {PROSPECTS.map((p) => (
        <button key={p.id} className={"row prospect" + (p.id === value ? " on" : "")} onClick={() => onPick(p.id)}>
          <span>
            <b>{p.nom}</b> · {p.role}, {p.lieu}
            <small>{p.caractere}</small>
          </span>
          <span className={"tag " + p.difficulte}>{p.difficulte}</span>
        </button>
      ))}
    </div>
  );
}

function RdvSetup({ onBack, onStart }: { onBack: () => void; onStart: (c: SessionConfig) => void }) {
  const [prospect, setProspect] = useState(1);
  const [phase, setPhase] = useState(0);
  return (
    <main className="screen">
      <Back onBack={onBack} title="Rendez-vous" />
      <h2>1. Prospect</h2>
      <ProspectPicker value={prospect} onPick={setProspect} />
      <h2>2. Phase</h2>
      <div className="chips">
        {PHASES.map((ph) => (
          <button key={ph.id} className={"chip" + (phase === ph.id ? " on" : "")} onClick={() => setPhase(ph.id)}>
            {ph.id} · {ph.titre}
          </button>
        ))}
        <button className={"chip" + (phase === PHASE_COMPLETE ? " on" : "")} onClick={() => setPhase(PHASE_COMPLETE)}>
          Rendez-vous complet
        </button>
      </div>
      {phase !== PHASE_COMPLETE && (
        <details className="cheat">
          <summary>Tes questions pour cette phase</summary>
          <ol start={1}>
            {PHASES.find((p) => p.id === phase)!.preguntas.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ol>
        </details>
      )}
      <button className="primary" onClick={() => onStart({ mode: "rdv", prospectId: prospect, phase })}>
        Commencer
      </button>
    </main>
  );
}

function SubjSetup({ onBack, onStart }: { onBack: () => void; onStart: (c: SessionConfig) => void }) {
  const [prospect, setProspect] = useState(1);
  return (
    <main className="screen">
      <Back onBack={onBack} title="Subjonctif" />
      <button className="primary" onClick={() => onStart({ mode: "subj-drill" })}>
        Drills express avec Sofía (2 min)
      </button>
      <h2>Ou en situation, avec un prospect</h2>
      <p className="muted">Il te pose des questions qui t&apos;obligent à répondre au subjonctif.</p>
      <ProspectPicker value={prospect} onPick={setProspect} />
      <button className="primary" onClick={() => onStart({ mode: "subj-conv", prospectId: prospect })}>
        Commencer la conversation
      </button>
    </main>
  );
}
