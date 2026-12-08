import type { Verb } from "./engine";

export const VERBS: Verb[] = [
  // Réguliers
  { inf: "hablar", fr: "parler", diff: 1 },
  { inf: "trabajar", fr: "travailler", diff: 1 },
  { inf: "reservar", fr: "réserver", diff: 1 },
  { inf: "visitar", fr: "visiter", diff: 1 },
  { inf: "comprar", fr: "acheter", diff: 1 },
  { inf: "necesitar", fr: "avoir besoin de", diff: 1 },
  { inf: "llegar", fr: "arriver", diff: 1 },
  { inf: "buscar", fr: "chercher", diff: 1 },
  { inf: "pagar", fr: "payer", diff: 1 },
  { inf: "llamar", fr: "appeler", diff: 1 },
  { inf: "mandar", fr: "envoyer", diff: 1 },
  { inf: "firmar", fr: "signer", diff: 1 },
  { inf: "comer", fr: "manger", diff: 1 },
  { inf: "vender", fr: "vendre", diff: 1 },
  { inf: "comprender", fr: "comprendre", diff: 1 },
  { inf: "aprender", fr: "apprendre", diff: 1 },
  { inf: "vivir", fr: "vivre", diff: 1 },
  { inf: "recibir", fr: "recevoir", diff: 1 },
  { inf: "decidir", fr: "décider", diff: 1 },
  { inf: "escribir", fr: "écrire", diff: 1, part: "escrito" },
  { inf: "abrir", fr: "ouvrir", diff: 1, part: "abierto" },
  { inf: "leer", fr: "lire", diff: 2 },
  { inf: "creer", fr: "croire", diff: 2 },

  // Diphtongues et changements de radical
  { inf: "pensar", fr: "penser", diff: 2, stem: "ie" },
  { inf: "empezar", fr: "commencer", diff: 2, stem: "ie" },
  { inf: "entender", fr: "comprendre", diff: 2, stem: "ie" },
  { inf: "preferir", fr: "préférer", diff: 2, stem: "ie-i" },
  { inf: "sentir", fr: "ressentir", diff: 2, stem: "ie-i" },
  { inf: "encontrar", fr: "trouver", diff: 2, stem: "ue" },
  { inf: "contar", fr: "raconter", diff: 2, stem: "ue" },
  { inf: "volver", fr: "revenir", diff: 2, stem: "ue", part: "vuelto" },
  { inf: "resolver", fr: "résoudre", diff: 2, stem: "ue", part: "resuelto" },
  { inf: "dormir", fr: "dormir", diff: 2, stem: "ue-u" },
  { inf: "jugar", fr: "jouer", diff: 2, stem: "ue" },
  { inf: "pedir", fr: "demander", diff: 2, stem: "i" },
  { inf: "servir", fr: "servir", diff: 2, stem: "i" },
  { inf: "seguir", fr: "suivre / continuer", diff: 2, stem: "i" },
  { inf: "repetir", fr: "répéter", diff: 2, stem: "i" },
  { inf: "elegir", fr: "choisir", diff: 2, stem: "i" },
  { inf: "construir", fr: "construire", diff: 2 },
  { inf: "conocer", fr: "connaître", diff: 2, yo: "conozco" },
  { inf: "ofrecer", fr: "offrir", diff: 2, yo: "ofrezco" },
  { inf: "aparecer", fr: "apparaître", diff: 2, yo: "aparezco" },

  // Irréguliers
  { inf: "tener", fr: "avoir", diff: 3, stem: "ie", yo: "tengo", pret: "tuv", fut: "tendr" },
  { inf: "mantener", fr: "maintenir", diff: 3, stem: "ie", yo: "mantengo", pret: "mantuv", fut: "mantendr" },
  { inf: "venir", fr: "venir", diff: 3, stem: "ie", yo: "vengo", pret: "vin", fut: "vendr" },
  { inf: "poner", fr: "mettre", diff: 3, yo: "pongo", pret: "pus", fut: "pondr", part: "puesto" },
  { inf: "proponer", fr: "proposer", diff: 3, yo: "propongo", pret: "propus", fut: "propondr", part: "propuesto" },
  { inf: "salir", fr: "sortir", diff: 3, yo: "salgo", fut: "saldr" },
  { inf: "hacer", fr: "faire", diff: 3, yo: "hago", pret: "hic", pret3: "hizo", fut: "har", part: "hecho" },
  { inf: "querer", fr: "vouloir", diff: 3, stem: "ie", pret: "quis", fut: "querr" },
  { inf: "poder", fr: "pouvoir", diff: 3, stem: "ue", pret: "pud", fut: "podr" },
  { inf: "saber", fr: "savoir", diff: 3, pret: "sup", fut: "sabr", full: {
    presente: ["sé", "sabes", "sabe", "sabemos", "sabéis", "saben"],
    subjPres: ["sepa", "sepas", "sepa", "sepamos", "sepáis", "sepan"],
  } },
  { inf: "decir", fr: "dire", diff: 3, pret: "dij", fut: "dir", part: "dicho", full: {
    presente: ["digo", "dices", "dice", "decimos", "decís", "dicen"],
  } },
  { inf: "traer", fr: "apporter", diff: 3, yo: "traigo", pret: "traj" },
  { inf: "oír", fr: "entendre", diff: 3, full: {
    presente: ["oigo", "oyes", "oye", "oímos", "oís", "oyen"],
  } },
  { inf: "conducir", fr: "conduire", diff: 3, yo: "conduzco", pret: "conduj" },
  { inf: "traducir", fr: "traduire", diff: 3, yo: "traduzco", pret: "traduj" },
  { inf: "estar", fr: "être (état, lieu)", diff: 3, pret: "estuv", full: {
    presente: ["estoy", "estás", "está", "estamos", "estáis", "están"],
    subjPres: ["esté", "estés", "esté", "estemos", "estéis", "estén"],
  } },
  { inf: "ser", fr: "être", diff: 3, full: {
    presente: ["soy", "eres", "es", "somos", "sois", "son"],
    indefinido: ["fui", "fuiste", "fue", "fuimos", "fuisteis", "fueron"],
    imperfecto: ["era", "eras", "era", "éramos", "erais", "eran"],
    subjPres: ["sea", "seas", "sea", "seamos", "seáis", "sean"],
  } },
  { inf: "ir", fr: "aller", diff: 3, full: {
    presente: ["voy", "vas", "va", "vamos", "vais", "van"],
    indefinido: ["fui", "fuiste", "fue", "fuimos", "fuisteis", "fueron"],
    imperfecto: ["iba", "ibas", "iba", "íbamos", "ibais", "iban"],
    subjPres: ["vaya", "vayas", "vaya", "vayamos", "vayáis", "vayan"],
  } },
  { inf: "dar", fr: "donner", diff: 3, full: {
    presente: ["doy", "das", "da", "damos", "dais", "dan"],
    indefinido: ["di", "diste", "dio", "dimos", "disteis", "dieron"],
    subjPres: ["dé", "des", "dé", "demos", "deis", "den"],
  } },
  { inf: "ver", fr: "voir", diff: 3, part: "visto", full: {
    presente: ["veo", "ves", "ve", "vemos", "veis", "ven"],
    indefinido: ["vi", "viste", "vio", "vimos", "visteis", "vieron"],
    imperfecto: ["veía", "veías", "veía", "veíamos", "veíais", "veían"],
  } },
];

export const verb = (inf: string) => {
  const v = VERBS.find((x) => x.inf === inf);
  if (!v) throw new Error(`Verbe inconnu : ${inf}`);
  return v;
};
