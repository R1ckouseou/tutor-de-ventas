"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { kickoff, sessionTitle, type SessionConfig } from "@/lib/prompts";
import { bilan as fetchBilan, chat, transcribe, type Msg } from "@/lib/client/api";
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
}: {
  cfg: SessionConfig;
  settings: AppSettings;
  onExit: () => void;
  onBilan: (s: SavedSession) => void;
}) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [streaming, setStreaming] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState("");
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  const [startedAt] = useState(() => Date.now());
  const [now, setNow] = useState(Date.now());

  const recorder = useRef<Recorder | null>(null);
  const msgsRef = useRef<Msg[]>([]);
  const idRef = useRef(`${Date.now()}`);
  const bottom = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  const tts = { voiceURI: settings.voiceURI, rate: settings.rate };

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
      const visible = msgsRef.current.filter((m) => !m.hidden);
      if (visible.filter((m) => m.role === "user").length === 0) return null;
      const s: SavedSession = {
        id: idRef.current,
        date: new Date(startedAt).toISOString(),
        title: sessionTitle(cfg),
        cfg,
        messages: visible.map(({ role, content }) => ({ role, content })),
        ...extra,
      };
      await saveSession(s).catch(() => {});
      return s;
    },
    [cfg, startedAt],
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
        setMsgs([...history, { role: "assistant", content: full.trim() }]);
      } catch (e) {
        setError((e as Error).message);
        setMsgs(history);
      } finally {
        setStreaming("");
        setStatus("idle");
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cfg, settings.voiceURI, settings.rate],
  );

  // L'interlocuteur ouvre la conversation.
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const first: Msg[] = [{ role: "user", content: kickoff(cfg), hidden: true }];
    setMsgs(first);
    respond(first);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(
    () => () => {
      stopSpeaking();
      releaseMic();
    },
    [],
  );

  const sendText = async (text: string) => {
    const t = text.trim();
    if (!t) return;
    const history: Msg[] = [...msgsRef.current, { role: "user", content: t }];
    setMsgs(history);
    persist();
    await respond(history);
    persist();
  };

  const toggleMic = async () => {
    setError("");
    if (status === "recording") {
      setStatus("transcribing");
      try {
        const file = await recorder.current!.stop();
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
    stopSpeaking();
    releaseMic();
    const userTurns = msgsRef.current.filter((m) => m.role === "user" && !m.hidden).length;
    if (userTurns < 2) {
      if (userTurns === 0 || confirm("Session trop courte pour un bilan. Quitter quand même ?")) {
        await persist();
        onExit();
      }
      return;
    }
    setStatus("bilan");
    try {
      const b = await fetchBilan(msgsRef.current);
      const s = await persist({ bilan: b });
      if (s) onBilan(s);
    } catch (e) {
      await persist();
      setError((e as Error).message + " La session est sauvegardée sans bilan.");
      setStatus("idle");
    }
  };

  const minutes = Math.floor((now - startedAt) / 60000);
  const busy = status === "transcribing" || status === "thinking" || status === "bilan";

  const micLabel = {
    idle: "Appuie et parle",
    recording: "Appuie pour envoyer",
    transcribing: "Transcription…",
    thinking: "Il réfléchit…",
    bilan: "Bilan en cours…",
  }[status];

  return (
    <main className="session">
      <header className="top">
        <button className="icon" aria-label="Quitter" onClick={finish} disabled={status === "bilan"}>
          ←
        </button>
        <h1 className="small-title">{sessionTitle(cfg)}</h1>
        <span className="timer">{minutes} min</span>
      </header>

      <div className="chat">
        {messages.map((m, i) =>
          m.hidden ? null : (
            <div
              key={i}
              className={`bubble ${m.role}${m.role === "assistant" && settings.hideText && !revealed.has(i) ? " blurred" : ""}`}
              onClick={() => m.role === "assistant" && setRevealed(new Set(revealed).add(i))}
            >
              {m.role === "assistant" ? renderTutor(m.content) : m.content}
            </div>
          ),
        )}
        {streaming && <div className={`bubble assistant${settings.hideText ? " blurred" : ""}`}>{renderTutor(streaming)}</div>}
        {status === "thinking" && !streaming && <div className="bubble assistant dots">…</div>}
        {error && (
          <p className="error">
            {error}
            {status === "idle" && messages[messages.length - 1]?.role === "user" && (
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
            Terminer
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
    </main>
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
