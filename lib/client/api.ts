import type { SessionConfig } from "../prompts";
import type { Bilan } from "./db";

export type Msg = { role: "user" | "assistant"; content: string; hidden?: boolean };

const KEY = "tdv-access-code";

export function getCode(): string {
  try {
    return localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}
export function setCode(code: string) {
  try {
    localStorage.setItem(KEY, code);
  } catch {
    /* stockage indisponible */
  }
}

function headers(extra: Record<string, string> = {}) {
  return { "x-app-key": getCode(), ...extra };
}

async function fail(r: Response): Promise<never> {
  let msg = `Erreur ${r.status}`;
  try {
    msg = ((await r.json()) as { error?: string }).error ?? msg;
  } catch {
    /* corps non JSON */
  }
  if (r.status === 401) msg = "Code d'accès invalide. Va dans Réglages.";
  throw new Error(msg);
}

export async function transcribe(file: File): Promise<string> {
  const fd = new FormData();
  fd.append("audio", file);
  const r = await fetch("/api/transcribe", { method: "POST", body: fd, headers: headers() });
  if (!r.ok) await fail(r);
  return ((await r.json()) as { text: string }).text;
}

export async function chat(cfg: SessionConfig, messages: Msg[], onChunk: (t: string) => void): Promise<string> {
  const r = await fetch("/api/chat", {
    method: "POST",
    headers: headers({ "content-type": "application/json" }),
    body: JSON.stringify({ cfg, messages: messages.map(({ role, content }) => ({ role, content })) }),
  });
  if (!r.ok || !r.body) await fail(r);
  const reader = r.body!.getReader();
  const dec = new TextDecoder();
  let full = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const t = dec.decode(value, { stream: true });
    full += t;
    onChunk(t);
  }
  return full;
}

export async function bilan(messages: Msg[]): Promise<Bilan> {
  const r = await fetch("/api/bilan", {
    method: "POST",
    headers: headers({ "content-type": "application/json" }),
    body: JSON.stringify({ messages: messages.filter((m) => !m.hidden).map(({ role, content }) => ({ role, content })) }),
  });
  if (!r.ok) await fail(r);
  return (await r.json()) as Bilan;
}
