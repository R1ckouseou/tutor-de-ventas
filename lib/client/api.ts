import type { Erreur, SessionConfig } from "../prompts";
import type { Bilan } from "./db";

export type Correction = { ok: boolean; erreurs: Erreur[]; mieux: string };
export type Msg = { role: "user" | "assistant"; content: string; hidden?: boolean; corr?: Correction };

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
  if (r.status === 429) msg = "Trop de requêtes d'un coup. Attends quelques secondes et réessaie.";
  if (r.status === 504) msg = "Le serveur a mis trop de temps à répondre. Réessaie.";
  throw new Error(msg);
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// fetch avec délai maximum et une relance automatique si le réseau coupe ou si le serveur sature.
async function robustFetch(url: string, init: RequestInit, timeoutMs: number, retries = 1): Promise<Response> {
  for (let attempt = 0; ; attempt++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const r = await fetch(url, { ...init, signal: ctrl.signal });
      clearTimeout(timer);
      if ((r.status === 429 || r.status >= 500) && attempt < retries) {
        await sleep(1500);
        continue;
      }
      return r;
    } catch (e) {
      clearTimeout(timer);
      if (attempt < retries) {
        await sleep(1000);
        continue;
      }
      if ((e as Error).name === "AbortError") throw new Error("Pas de réponse (connexion lente ?). Réessaie.");
      throw new Error("Connexion perdue. Vérifie ton réseau et réessaie.");
    }
  }
}

export async function transcribe(file: File): Promise<string> {
  const fd = new FormData();
  fd.append("audio", file);
  const r = await robustFetch("/api/transcribe", { method: "POST", body: fd, headers: headers() }, 30000);
  if (!r.ok) await fail(r);
  return ((await r.json()) as { text: string }).text;
}

export async function chat(cfg: SessionConfig, messages: Msg[], onChunk: (t: string) => void): Promise<string> {
  const r = await robustFetch(
    "/api/chat",
    {
      method: "POST",
      headers: headers({ "content-type": "application/json" }),
      body: JSON.stringify({ cfg, messages: messages.map(({ role, content }) => ({ role, content })) }),
    },
    45000,
  );
  if (!r.ok || !r.body) await fail(r);
  const reader = r.body!.getReader();
  const dec = new TextDecoder();
  let full = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const t = dec.decode(value, { stream: true });
      full += t;
      onChunk(t);
    }
  } catch {
    // Flux coupé en route : on garde ce qui est arrivé s'il y a quelque chose.
    if (!full.trim()) throw new Error("La réponse a été coupée. Réessaie.");
  }
  if (!full.trim()) throw new Error("Réponse vide. Réessaie.");
  return full;
}

export async function correct(sentence: string, context: string): Promise<Correction | null> {
  try {
    const r = await robustFetch(
      "/api/correct",
      { method: "POST", headers: headers({ "content-type": "application/json" }), body: JSON.stringify({ sentence, context }) },
      25000,
    );
    if (!r.ok) return null;
    const c = (await r.json()) as Correction;
    return { ok: !!c.ok, erreurs: Array.isArray(c.erreurs) ? c.erreurs : [], mieux: c.mieux ?? "" };
  } catch {
    return null; // la correction en direct est un bonus : on n'interrompt jamais la conversation pour elle
  }
}

export async function bilan(messages: Msg[]): Promise<Bilan> {
  const r = await robustFetch(
    "/api/bilan",
    {
      method: "POST",
      headers: headers({ "content-type": "application/json" }),
      body: JSON.stringify({ messages: messages.filter((m) => !m.hidden).map(({ role, content }) => ({ role, content })) }),
    },
    60000,
  );
  if (!r.ok) await fail(r);
  return (await r.json()) as Bilan;
}

export type Prep = {
  objectif: string;
  vocabulaire: { es: string; fr: string }[];
  phrases: { es: string; fr: string }[];
  piege: string;
  echauffement: string;
};

export async function prep(cfg: SessionConfig): Promise<Prep> {
  const r = await robustFetch(
    "/api/prep",
    { method: "POST", headers: headers({ "content-type": "application/json" }), body: JSON.stringify({ cfg }) },
    30000,
  );
  if (!r.ok) await fail(r);
  return (await r.json()) as Prep;
}
