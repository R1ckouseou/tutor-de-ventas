// Petit wrapper IndexedDB pour l'historique des sessions et des bilans.
import type { Erreur, SessionConfig } from "../prompts";
import type { Correction } from "./api";

export type Bilan = {
  erreurs: { dit: string; correct: string; regle: string }[];
  subjonctif: {
    reussis: string[];
    rates: { dit: string; correct: string }[];
    occasions: string[];
  };
  expressions: { es: string; fr: string }[];
  fluidite: number;
  conseil: string;
};

export type SavedSession = {
  id: string;
  date: string; // ISO
  title: string;
  cfg: SessionConfig;
  messages: { role: "user" | "assistant"; content: string; corr?: Correction }[];
  bilan?: Bilan;
  ongoing?: boolean; // session pas encore terminée : on peut la reprendre
};

const DB = "tutor-de-ventas";
const STORE = "sessions";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: "id" });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveSession(s: SavedSession) {
  const db = await open();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put(s);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function listSessions(): Promise<SavedSession[]> {
  const db = await open();
  const all = await new Promise<SavedSession[]>((resolve, reject) => {
    const req = db.transaction(STORE).objectStore(STORE).getAll();
    req.onsuccess = () => resolve(req.result as SavedSession[]);
    req.onerror = () => reject(req.error);
  });
  return all.sort((a, b) => b.date.localeCompare(a.date));
}

// Dernière session interrompue (fermeture de l'appli, plantage…) de moins de 12 h.
export async function getOngoing(): Promise<SavedSession | null> {
  const all = await listSessions();
  const s = all[0];
  if (!s?.ongoing || s.bilan) return null;
  if (Date.now() - new Date(s.date).getTime() > 12 * 3600 * 1000) return null;
  return s;
}

// Erreurs à retravailler : celles des bilans les plus récents, sans doublons.
export function erreursDe(sessions: SavedSession[], max = 10): Erreur[] {
  const out: Erreur[] = [];
  const seen = new Set<string>();
  for (const s of sessions) {
    if (!s.bilan && !s.messages.some((m) => m.corr?.erreurs.length)) continue;
    const list: Erreur[] = [
      ...(s.bilan?.erreurs ?? []),
      ...s.messages.flatMap((m) => m.corr?.erreurs ?? []),
      ...(s.bilan?.subjonctif.rates ?? []).map((r) => ({ ...r, regle: "subjonctif" })),
    ];
    for (const e of list) {
      const k = e.correct.toLowerCase().trim();
      if (!k || seen.has(k)) continue;
      seen.add(k);
      out.push(e);
      if (out.length >= max) return out;
    }
  }
  return out;
}

export async function deleteSession(id: string) {
  const db = await open();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
