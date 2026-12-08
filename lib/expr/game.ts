import { ITEMS, type ExprItem } from "./items";

export type ExprLevel = { id: string; titre: string; desc: string; filter: (i: ExprItem) => boolean };

export const EXPR_LEVELS: ExprLevel[] = [
  { id: "x1", titre: "Expressions imagées", desc: "Estar en las nubes, meter la pata…", filter: (i) => i.t === "sens" },
  { id: "x2", titre: "Complète l'expression", desc: "Más vale ___ que nunca", filter: (i) => i.t === "fill" },
  { id: "x3", titre: "Small talk naturel", desc: "¡Vale!, me apetece, ¡que aproveche!", filter: (i) => i.theme === "quotidien" },
  { id: "x4", titre: "Phrases de rendez-vous", desc: "Sin compromiso, presupuesto, ¿le conviene?", filter: (i) => i.theme === "vente" },
  { id: "x5", titre: "Faux amis et gallicismes", desc: "realizar, embarazada, demandar…", filter: (i) => i.theme === "fauxamis" },
  { id: "x6", titre: "Grand mélange", desc: "Tout, du plus simple au plus piégeux", filter: () => true },
];

export const EXPR_ROUND = 10;

export const PROMPTS: Record<ExprItem["t"], string> = {
  sens: "Que veut dire cette expression ?",
  fill: "Complète l'expression",
  fr2es: "Comment le dire naturellement ?",
  fix: "Quelle phrase est correcte en espagnol ?",
};

// Le texte à lire à voix haute après la réponse (toujours de l'espagnol).
export const spoken = (i: ExprItem) => (i.t === "sens" ? i.q : i.t === "fill" ? i.q.replace("___", i.a) : i.a);

const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);

// Difficulté évolutive : la série de bonnes réponses débloque des expressions plus difficiles.
export function nextItem(level: ExprLevel, streak: number, used: Set<string>): ExprItem {
  const pool = ITEMS.filter((i) => level.filter(i) && !used.has(i.q));
  const all = pool.length ? pool : ITEMS.filter(level.filter);
  const tiers = ([1, 2, 3] as const).filter((d) => all.some((i) => i.diff === d));
  const idx = Math.min(tiers.length - 1, Math.floor(streak / 3));
  const target = Math.random() < 0.6 ? tiers[idx] : tiers[Math.floor(Math.random() * (idx + 1))];
  const cands = all.filter((i) => i.diff === target);
  const list = cands.length ? cands : all;
  return list[Math.floor(Math.random() * list.length)];
}

export const options = (i: ExprItem) => shuffle([i.a, ...i.d]);

const KEY = "tdv-expr";
export function loadExprProgress(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}");
  } catch {
    return {};
  }
}
export function saveExprBest(id: string, score: number) {
  const p = loadExprProgress();
  if ((p[id] ?? -1) < score) {
    p[id] = score;
    try {
      localStorage.setItem(KEY, JSON.stringify(p));
    } catch {
      /* stockage indisponible */
    }
  }
}
export const exprStars = (s: number | undefined) => (s == null ? 0 : s >= 9 ? 3 : s >= 7 ? 2 : s >= 5 ? 1 : 0);
