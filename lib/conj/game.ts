import { answers, hint, PERSONS, TENSES, type Tense } from "./engine";
import { VERBS, verb } from "./verbs";
import { LEVELS, type Level, type Sentence } from "./levels";

export type Question = {
  key: string;
  tense: Tense;
  inf: string;
  fr: string;
  p: number;
  pronoun: string; // pronom affiché (forme) ou personne rappelée (phrase)
  sentence?: string; // phrase avec ___
  accepted: string[];
  explain: string; // pourquoi / indice
};

export const ROUND = 12;

const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);

const PRONOUNS = [["yo"], ["tú"], ["él", "ella", "usted"], ["nosotros"], ["vosotros"], ["ellos", "ellas", "ustedes"]];

function randomPerson() {
  // vosotros moins souvent : utile en Espagne, mais moins fréquent en rendez-vous (on y vouvoie).
  const w = [1, 1, 1.4, 1, 0.5, 1.2];
  let r = Math.random() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < 6; i++) if ((r -= w[i]) < 0) return i;
  return 2;
}

// Difficulté évolutive : plus la série de bonnes réponses est longue, plus les verbes sont durs.
export function formQuestion(level: Level, streak: number, lastInf?: string): Question {
  const diffs = level.diffs ?? [1, 2, 3];
  const idx = Math.min(diffs.length - 1, Math.floor(streak / 3));
  const allowed = diffs.slice(0, idx + 1);
  // 60 % sur le niveau de difficulté courant, 40 % sur les précédents.
  const target = Math.random() < 0.6 ? diffs[idx] : pick(allowed);
  const pool = VERBS.filter((v) => v.diff === target && v.inf !== lastInf);
  const v = pick(pool.length ? pool : VERBS);
  const tense = pick(level.tenses!);
  const p = randomPerson();
  return {
    key: `${v.inf}-${tense}-${p}`,
    tense,
    inf: v.inf,
    fr: v.fr,
    p,
    pronoun: pick(PRONOUNS[p]),
    accepted: answers(v, tense, p),
    explain: hint(v, tense),
  };
}

export function sentenceQuestion(s: Sentence): Question {
  const v = verb(s.inf);
  return {
    key: s.txt,
    tense: s.t,
    inf: v.inf,
    fr: v.fr,
    p: s.p,
    pronoun: PERSONS[s.p],
    sentence: s.txt,
    accepted: answers(v, s.t, s.p),
    explain: `${s.why}${hint(v, s.t) ? " · " + hint(v, s.t) : ""}`,
  };
}

export function sentenceDeck(level: Level): Question[] {
  return shuffle(level.sentences!).slice(0, ROUND).map(sentenceQuestion);
}

export const tenseLabel = (t: Tense) => `${TENSES[t].fr} · ${TENSES[t].es}`;

// Progression (meilleur score par niveau), stockée sur le téléphone.
const KEY = "tdv-conj";
export function loadProgress(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}");
  } catch {
    return {};
  }
}
export function saveBest(id: string, score: number) {
  const p = loadProgress();
  if ((p[id] ?? -1) < score) {
    p[id] = score;
    try {
      localStorage.setItem(KEY, JSON.stringify(p));
    } catch {
      /* stockage indisponible */
    }
  }
}
export const stars = (score: number | undefined) => (score == null ? 0 : score >= 11 ? 3 : score >= 9 ? 2 : score >= 6 ? 1 : 0);

// Prochain niveau conseillé : le premier qui n'a pas encore 2 étoiles.
export function nextLevel(track: "conj" | "subj"): Level {
  const p = loadProgress();
  const list = LEVELS.filter((l) => l.track === track);
  return list.find((l) => stars(p[l.id]) < 2) ?? list[list.length - 1];
}
