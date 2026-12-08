// Conjugueur espagnol local : instantané, gratuit, sans erreur de modèle.

export type Tense =
  | "presente"
  | "indefinido"
  | "imperfecto"
  | "futuro"
  | "condicional"
  | "perfecto"
  | "pluscuam"
  | "subjPres"
  | "subjImp"
  | "subjPerf";

export type StemType = "ie" | "ue" | "i" | "ie-i" | "ue-u";

export type Verb = {
  inf: string;
  fr: string;
  diff: 1 | 2 | 3; // 1 régulier, 2 diphtongue/orthographe, 3 irrégulier
  stem?: StemType; // changement de radical au présent
  yo?: string; // 1re personne du présent irrégulière (tengo, conozco…)
  pret?: string; // radical fort du passé simple (tuv, dij…)
  pret3?: string; // 3e personne du singulier spéciale (hizo)
  fut?: string; // radical du futur/conditionnel (tendr…)
  part?: string; // participe irrégulier
  full?: Partial<Record<"presente" | "indefinido" | "imperfecto" | "subjPres", string[]>>;
};

export const PERSONS = ["yo", "tú", "él/ella/usted", "nosotros", "vosotros", "ellos/ustedes"];

export const TENSES: Record<Tense, { fr: string; es: string }> = {
  presente: { fr: "Présent", es: "Presente" },
  indefinido: { fr: "Passé simple", es: "Pretérito indefinido" },
  imperfecto: { fr: "Imparfait", es: "Pretérito imperfecto" },
  futuro: { fr: "Futur", es: "Futuro" },
  condicional: { fr: "Conditionnel", es: "Condicional" },
  perfecto: { fr: "Passé composé", es: "Pretérito perfecto" },
  pluscuam: { fr: "Plus-que-parfait", es: "Pluscuamperfecto" },
  subjPres: { fr: "Subjonctif présent", es: "Presente de subjuntivo" },
  subjImp: { fr: "Subjonctif imparfait", es: "Imperfecto de subjuntivo" },
  subjPerf: { fr: "Subjonctif passé", es: "Pretérito perfecto de subjuntivo" },
};

const HABER = {
  presente: ["he", "has", "ha", "hemos", "habéis", "han"],
  imperfecto: ["había", "habías", "había", "habíamos", "habíais", "habían"],
  subjPres: ["haya", "hayas", "haya", "hayamos", "hayáis", "hayan"],
};

const ACC: Record<string, string> = { a: "á", e: "é", i: "í", o: "ó", u: "ú" };

const group = (v: Verb) => v.inf.slice(-2) as "ar" | "er" | "ir";
const base = (v: Verb) => v.inf.slice(0, -2);

function replaceLast(s: string, from: string, to: string) {
  const i = s.lastIndexOf(from);
  return i < 0 ? s : s.slice(0, i) + to + s.slice(i + from.length);
}

function accentLastVowel(s: string) {
  for (let i = s.length - 1; i >= 0; i--) {
    if (ACC[s[i]]) return s.slice(0, i) + ACC[s[i]] + s.slice(i + 1);
  }
  return s;
}

// Changement de radical : forte = présent (ie/ue/i), faible = 3e pers. du passé simple des verbes en -ir (i/u).
function strongStem(v: Verb, st: string) {
  switch (v.stem) {
    case "ie":
    case "ie-i":
      return replaceLast(st, "e", "ie");
    case "ue":
    case "ue-u":
      return v.inf === "jugar" ? replaceLast(st, "u", "ue") : replaceLast(st, "o", "ue");
    case "i":
      return replaceLast(st, "e", "i");
    default:
      return st;
  }
}
function weakStem(v: Verb, st: string) {
  if (group(v) !== "ir") return st;
  if (v.stem === "i" || v.stem === "ie-i") return replaceLast(st, "e", "i");
  if (v.stem === "ue-u") return replaceLast(st, "o", "u");
  return st;
}

// Orthographe devant la voyelle de la terminaison.
function ortho(v: Verb, st: string, ending: string) {
  const vowel = ending[0];
  const front = vowel === "e" || vowel === "é" || vowel === "i" || vowel === "í";
  const back = vowel === "a" || vowel === "o" || vowel === "á" || vowel === "ó";
  const inf = v.inf;
  if (front && group(v) === "ar") {
    if (inf.endsWith("car") && st.endsWith("c")) return st.slice(0, -1) + "qu";
    if (inf.endsWith("gar") && st.endsWith("g")) return st + "u";
    if (inf.endsWith("zar") && st.endsWith("z")) return st.slice(0, -1) + "c";
  }
  if (back) {
    if (inf.endsWith("guir") && st.endsWith("gu")) return st.slice(0, -1);
    if ((inf.endsWith("gir") || inf.endsWith("ger")) && st.endsWith("g")) return st.slice(0, -1) + "j";
  }
  return st;
}

const join = (v: Verb, st: string, e: string) => ortho(v, st, e) + e;

export function presente(v: Verb): string[] {
  if (v.full?.presente) return v.full.presente;
  const g = group(v);
  const E = g === "ar" ? ["o", "as", "a", "amos", "áis", "an"] : g === "er" ? ["o", "es", "e", "emos", "éis", "en"] : ["o", "es", "e", "imos", "ís", "en"];
  const b = base(v);
  const strong = strongStem(v, b);
  const uir = v.inf.endsWith("uir") && !v.inf.endsWith("guir");
  return E.map((e, p) => {
    if (p === 0 && v.yo) return v.yo;
    const st = p === 3 || p === 4 ? b : strong;
    if (uir && p !== 3 && p !== 4) return st + "y" + e;
    return join(v, st, e);
  });
}

export function indefinido(v: Verb): string[] {
  if (v.full?.indefinido) return v.full.indefinido;
  if (v.pret) {
    const j = v.pret.endsWith("j");
    const f = [v.pret + "e", v.pret + "iste", v.pret3 ?? v.pret + "o", v.pret + "imos", v.pret + "isteis", v.pret + (j ? "eron" : "ieron")];
    return f;
  }
  const g = group(v);
  const b = base(v);
  if (g === "ar") return ["é", "aste", "ó", "amos", "asteis", "aron"].map((e) => join(v, b, e));
  const weak = weakStem(v, b);
  const vowelStem = /[aeo]$/.test(b);
  const uir = /u$/.test(b) && !v.inf.endsWith("guir");
  if (vowelStem || uir) {
    const i = vowelStem ? "í" : "i";
    return [b + "í", b + i + "ste", b + "yó", b + i + "mos", b + i + "steis", b + "yeron"];
  }
  return [b + "í", b + "iste", weak + "ió", b + "imos", b + "isteis", weak + "ieron"].map((f) => f);
}

export function imperfecto(v: Verb): string[] {
  if (v.full?.imperfecto) return v.full.imperfecto;
  const b = base(v);
  const E = group(v) === "ar" ? ["aba", "abas", "aba", "ábamos", "abais", "aban"] : ["ía", "ías", "ía", "íamos", "íais", "ían"];
  return E.map((e) => b + e);
}

export function futuro(v: Verb): string[] {
  const st = v.fut ?? v.inf.replace(/ír$/, "ir");
  return ["é", "ás", "á", "emos", "éis", "án"].map((e) => st + e);
}

export function condicional(v: Verb): string[] {
  const st = v.fut ?? v.inf.replace(/ír$/, "ir");
  return ["ía", "ías", "ía", "íamos", "íais", "ían"].map((e) => st + e);
}

export function participio(v: Verb): string {
  if (v.part) return v.part;
  const b = base(v);
  if (group(v) === "ar") return b + "ado";
  return /[aeo]$/.test(b) ? b + "ído" : b + "ido";
}

export function subjPres(v: Verb): string[] {
  if (v.full?.subjPres) return v.full.subjPres;
  const g = group(v);
  const E = g === "ar" ? ["e", "es", "e", "emos", "éis", "en"] : ["a", "as", "a", "amos", "áis", "an"];
  const yo = presente(v)[0];
  const root = yo.replace(/o$/, "");
  const irregularYo = !!v.yo || !!v.full?.presente;
  return E.map((e, p) => {
    if ((p === 3 || p === 4) && v.stem && !irregularYo) {
      return join(v, weakStem(v, base(v)), e);
    }
    return join(v, root, e);
  });
}

export function subjImp(v: Verb, se = false): string[] {
  const r = indefinido(v)[5].replace(/ron$/, "");
  const s = se ? "se" : "ra";
  return [r + s, r + s + "s", r + s, accentLastVowel(r) + s + "mos", r + s + "is", r + s + "n"];
}

export function conjugate(v: Verb, t: Tense): string[] {
  switch (t) {
    case "presente":
      return presente(v);
    case "indefinido":
      return indefinido(v);
    case "imperfecto":
      return imperfecto(v);
    case "futuro":
      return futuro(v);
    case "condicional":
      return condicional(v);
    case "perfecto":
      return HABER.presente.map((h) => `${h} ${participio(v)}`);
    case "pluscuam":
      return HABER.imperfecto.map((h) => `${h} ${participio(v)}`);
    case "subjPres":
      return subjPres(v);
    case "subjImp":
      return subjImp(v);
    case "subjPerf":
      return HABER.subjPres.map((h) => `${h} ${participio(v)}`);
  }
}

// Toutes les réponses acceptées (formes en -se pour le subjonctif imparfait).
export function answers(v: Verb, t: Tense, p: number): string[] {
  const main = conjugate(v, t)[p];
  return t === "subjImp" ? [main, subjImp(v, true)[p]] : [main];
}

// Indice pédagogique affiché après une erreur.
export function hint(v: Verb, t: Tense): string {
  const h: string[] = [];
  if (t === "presente" || t === "subjPres") {
    if (v.yo) h.push(`« yo » irrégulier : ${v.yo}`);
    if (v.stem) h.push(`diphtongue ${{ ie: "e→ie", "ie-i": "e→ie", ue: v.inf === "jugar" ? "u→ue" : "o→ue", "ue-u": "o→ue", i: "e→i" }[v.stem]}${t === "presente" ? " (sauf nosotros/vosotros)" : ""}`);
    if (t === "subjPres") h.push(`se forme sur « yo » du présent (${presente(v)[0]}) : -o → ${group(v) === "ar" ? "-e" : "-a"}`);
  }
  if (t === "indefinido") {
    if (v.pret) h.push(`radical irrégulier : ${v.pret}- (sans accent)`);
    else if (group(v) === "ir" && (v.stem === "i" || v.stem === "ie-i" || v.stem === "ue-u")) h.push("e→i ou o→u à la 3e personne (él, ellos)");
  }
  if (t === "subjImp") h.push(`se forme sur « ellos » du passé simple : ${indefinido(v)[5]} → -ron + -ra`);
  if ((t === "futuro" || t === "condicional") && v.fut) h.push(`radical irrégulier : ${v.fut}-`);
  if ((t === "perfecto" || t === "pluscuam" || t === "subjPerf") && v.part) h.push(`participe irrégulier : ${v.part}`);
  if (v.full && (v.full as Record<string, unknown>)[t]) h.push("verbe totalement irrégulier : à connaître par cœur");
  return h.join(" · ");
}

// Compare en ignorant majuscules, espaces et (à part) les accents.
export function normalize(s: string) {
  return s.toLowerCase().trim().replace(/\s+/g, " ");
}
export function stripAccents(s: string) {
  return s.normalize("NFD").replace(/[́̈]/g, "").normalize("NFC");
}
export function check(input: string, accepted: string[]): "ok" | "accent" | "wrong" {
  const a = normalize(input);
  if (accepted.some((x) => normalize(x) === a)) return "ok";
  // L'oral ne fait pas la différence : une faute d'accent écrit compte juste, avec un avertissement.
  if (accepted.some((x) => stripAccents(normalize(x)) === stripAccents(a).replace(/ñ/g, "ñ"))) return "accent";
  return "wrong";
}
