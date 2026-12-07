"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { kickoff, sessionTitle, type Erreur, type SessionConfig } from "@/lib/prompts";
import { bilan as fetchBilan, chat, correct, transcribe, type Correction, type Msg } from "@/lib/client/api";
import { Recorder, releaseMic } from "@/lib/client/recorder";
import { SentenceSpeaker, speak, speakable, stopSpeaking } from "@/lib/client/tts";
import { saveSession, type SavedSession } from "@/lib/client/db";
import type { AppSettings } from "./Settings";

type Status = "idle" | "recording" | "transcribing" | "thinking" | "bilan";

export default function Session({
  cfg,
  settings,
  onExit,
  onBilan,
  resume,
  ephemeral = false,
}: {
  cfg: SessionConfig;
  settings: AppSettings;
  onExit: () => void;
  onBilan?: (s: SavedSession) => void;
  resume?: SavedSession;
  ephemeral?: boolean; // exercice express : ni sauvegarde ni bilan
}) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [streaming, setStreaming] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState("");
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  const [startedAt] = useState(() => (resume ? new Date(resume.date).getTime() : Date.now()));
  const [now, setNow] = useState(Date.now());
  const [drill, setDrill] = useState<Erreur[] | null>(null);

  const recorder = useRef<Recorder | null>(null);
  const msgsRef = useRef<Msg[]>([]);
  const idRef = useRef(resume?.id ?? `${Date.now()}`);
  const bottom = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  const tts = { voiceURI: settings.voiceURI, rate: settings.rate };
  const liveCorr = settings.liveCorr && !ephemeral && cfg.mode !== "revision" && cfg.mode !== "subj-drill";

  const setMsgs = (m: Msg[]) => {
    msgsRef.current = m;
    setMessages(m);
  };

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streaming, status]);

  const persist = useCallback(
    async (extra?: Partial<SavedSession>) => {
      if (ephemeral) return null;
      const visible = msgsRef.current.filter((m) => !m.hidden);
      if (visible.filter((m) => m.role === "user").length === 0) return null;
      const s: SavedSession = {
        id: idRef.current,
        date: new Date(startedAt).toISOString(),
        title: sessionTitle(cfg),
        cfg,
        messages: visible.map(({ role, content, corr }) => (corr ? { role, content, corr } : { role, content })),
        ongoing: true,
        ...extra,
      };
      await saveSession(s).catch(() => {});
      return s;
    },
    [cfg, startedAt, ephemeral],
  );

  const respond = useCallback(
    async (history: Msg[]) => {
      setStatus("thinking");
      setError("");
      const speaker = new SentenceSpeaker(tts);
      let acc = "";
      try {
        const full = await chat(cfg, history, (chunk) => {
          acc += chunk;
          setStreaming(acc);
          speaker.push(chunk);
        });
        speaker.flush();
        // msgsRef peut avoir reçu une correction entre-temps : on repart de sa version.
        setMsgs([...msgsRef.current, { role: "assistant", content: full.trim() }]);
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setStreaming("");
        setStatus("idle");
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cfg, settings.voiceURI, settings.rate],
  );

  // Démarrage : l'interlocuteur ouvre la conversation, ou on reprend une session interrompue.
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const first: Msg = { role: "user", content: kickoff(cfg), hidden: true };
    if (resume?.messages.length) {
      const restored: Msg[] = [first, ...resume.messages];
      setMsgs(restored);
      if (restored[restored.length - 1].role === "user") respond(restored);
      return;
    }
    setMsgs([first]);
    respond([first]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(
    () => () => {
      recorder.current?.cancel();
      stopSpeaking();
      if (!ephemeral) releaseMic();
    },
    [ephemeral],
  );

  const attachCorrection = (index: number, c: Correction) => {
    const copy = [...msgsRef.current];
    if (!copy[index]) return;
    copy[index] = { ...copy[index], corr: c };
    setMsgs(copy);
    persist();
  };

  const sendText = async (text: string) => {
    const t = text.trim();
    if (!t) return;
    const prevAssistant = [...msgsRef.current].reverse().find((m) => m.role === "assistant")?.content ?? "";
    const history: Msg[] = [...msgsRef.current, { role: "user", content: t }];
    const index = history.length - 1;
    setMsgs(history);
    persist();
    if (liveCorr) correct(t, prevAssistant).then((c) => c && attachCorrection(index, c));
    await respond(history);
    persist();
  };

  const toggleMic = async () => {
    setError("");
    if (status === "recording") {
      setStatus("transcribing");
      try {
        const file = await recorder.current!.stop();
        if (file.size < 1000) {
          setError("Enregistrement vide. Appuie, parle, puis appuie à nouveau.");
          setStatus("idle");
          return;
        }
        const text = await transcribe(file);
        if (!text) {
          setError("Je n'ai rien entendu. Réessaie en parlant plus près du micro.");
          setStatus("idle");
          return;
        }
        await sendText(text);
      } catch (e) {
        setError((e as Error).message);
        setStatus("idle");
      }
      return;
    }
    if (status !== "idle") return;
    stopSpeaking();
    try {
      recorder.current ??= new Recorder();
      await recorder.current.start();
      setStatus("recording");
    } catch {
      setError("Micro inaccessible. Autorise le micro pour ce site dans les réglages du navigateur.");
    }
  };

  const lastAssistant = [...messages].reverse().find((m) => m.role === "assistant");

  const finish = async () => {
    recorder.current?.cancel();
    stopSpeaking();
    if (ephemeral) return onExit();
    releaseMic();
    const userTurns = msgsRef.current.filter((m) => m.role === "user" && !m.hidden).length;
    if (userTurns < 2) {
      if (userTurns === 0 || confirm("Session trop courte pour un bilan. Quitter quand même ?")) {
        await persist({ ongoing: false });
        onExit();
      }
      return;
    }
    setStatus("bilan");
    setError("");
    try {
      const b = await fetchBilan(msgsRef.current);
      const s = await persist({ bilan: b, ongoing: false });
      if (s) onBilan?.(s);
    } catch (e) {
      await persist({ ongoing: false });
      setError((e as Error).message + " La session est sauvegardée : tu peux réessayer le bilan avec « Terminer ».");
      setStatus("idle");
    }
  };

  const minutes = Math.floor((now - startedAt) / 60000);
  const busy = status === "transcribing" || status === "thinking" || status === "bilan";
  const lastIsUser = messages[messages.length - 1]?.role === "user";

  const micLabel = {
    idle: "Appuie et parle",
    recording: "Appuie pour envoyer",
    transcribing: "Transcription…",
    thinking: ephemeral ? "Sofía réfléchit…" : "Il réfléchit…",
    bilan: "Bilan en cours…",
  }[status];

  return (
    <main className={"session" + (ephemeral ? " express" : "")}>
      <header className="top">
        <button className="icon" aria-label="Quitter" onClick={finish} disabled={status === "bilan"}>
          ←
        </button>
        <h1 className="small-title">{sessionTitle(cfg)}</h1>
        <span className="timer">{ephemeral ? "" : `${minutes} min`}</span>
      </header>

      <div className="chat">
        {messages.map((m, i) =>
          m.hidden ? null : (
            <div key={i} className={`msg ${m.role}`}>
              <div
                className={`bubble ${m.role}${m.role === "assistant" && settings.hideText && !revealed.has(i) ? " blurred" : ""}`}
                onClick={() => m.role === "assistant" && setRevealed(new Set(revealed).add(i))}
              >
                {m.role === "assistant" ? renderTutor(m.content) : m.content}
              </div>
              {m.corr && <CorrectionCard c={m.corr} onSpeak={(t) => speak(t, tts, 0.9)} onDrill={() => { stopSpeaking(); setDrill(m.corr!.erreurs); }} />}
            </div>
          ),
        )}
        {streaming && <div className={`bubble assistant${settings.hideText ? " blurred" : ""}`}>{renderTutor(streaming)}</div>}
        {status === "thinking" && !streaming && <div className="bubble assistant dots">…</div>}
        {error && (
          <p className="error">
            {error}
            {status === "idle" && lastIsUser && (
              <button className="link" onClick={() => respond(msgsRef.current)}>
                Réessayer
              </button>
            )}
          </p>
        )}
        <div ref={bottom} />
      </div>

      <footer className="controls">
        <div className="row-btns">
          <button
            className="secondary"
            disabled={!lastAssistant || busy}
            onClick={() => {
              stopSpeaking();
              speak(lastAssistant!.content, tts, 0.75);
            }}
          >
            Repetir más despacio
          </button>
          <button className="secondary" onClick={() => setTyping(!typing)} disabled={status === "bilan"}>
            {typing ? "Micro" : "Clavier"}
          </button>
          <button className="secondary end" onClick={finish} disabled={busy}>
            {ephemeral ? "Retour" : "Terminer"}
          </button>
        </div>

        {typing ? (
          <form
            className="type"
            onSubmit={(e) => {
              e.preventDefault();
              if (busy) return;
              sendText(draft);
              setDraft("");
            }}
          >
            <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Escribe en español…" />
            <button className="primary" disabled={busy}>
              Envoyer
            </button>
          </form>
        ) : (
          <button className={`mic ${status}`} onClick={toggleMic} disabled={busy} aria-label={micLabel}>
            <span className="mic-dot" />
            <span>{micLabel}</span>
          </button>
        )}
      </footer>

      {drill && (
        <div className="overlay">
          <Session
            cfg={{ mode: "revision", erreurs: drill, express: true }}
            settings={settings}
            ephemeral
            onExit={() => setDrill(null)}
          />
        </div>
      )}
    </main>
  );
}

function CorrectionCard({ c, onSpeak, onDrill }: { c: Correction; onSpeak: (t: string) => void; onDrill: () => void }) {
  if (c.ok && !c.mieux) return <div className="corr ok">✓ Correct</div>;
  return (
    <div className="corr">
      {c.erreurs.map((e, i) => (
        <div key={i} className="corr-line">
          <span className="wrong">{e.dit}</span> →{" "}
          <button className="say" onClick={() => onSpeak(e.correct)} title="Écouter">
            {e.correct} 🔊
          </button>
          <div className="rule">{e.regle}</div>
        </div>
      ))}
      {c.mieux && (
        <div className="corr-line">
          <span className="muted">Plus naturel : </span>
          <button className="say" onClick={() => onSpeak(c.mieux)}>
            {c.mieux} 🔊
          </button>
        </div>
      )}
      {c.erreurs.length > 0 && (
        <button className="drill-btn" onClick={onDrill}>
          S&apos;entraîner tout de suite
        </button>
      )}
    </div>
  );
}

// Affiche les explications en français [FR: …] à part.
function renderTutor(text: string) {
  const parts = text.split(/(\[[^\]]*\]?)/g);
  return parts.map((p, i) =>
    p.startsWith("[") ? (
      <span key={i} className="fr-note">
        {p.replace(/^\[(FR:)?\s*/, "").replace(/\]$/, "")}
      </span>
    ) : (
      <span key={i}>{speakable(p) ? p : ""}</span>
    ),
  );
}
