import type { Tense } from "./engine";

export type Sentence = { txt: string; inf: string; p: number; t: Tense; why: string };

export type Level = {
  id: string;
  track: "conj" | "subj";
  titre: string;
  desc: string;
  tenses?: Tense[]; // niveaux « formes » : pronom + verbe
  diffs?: (1 | 2 | 3)[]; // difficulté des verbes, du plus simple au plus dur
  sentences?: Sentence[]; // niveaux « phrases » : choisir le bon mode
};

// ___ marque le trou. p : 0 yo, 1 tú, 2 él/usted, 3 nosotros, 4 vosotros, 5 ellos/ustedes.
export const PHRASES_PRESENT: Sentence[] = [
  { txt: "Le recomiendo que ___ en la próxima edición.", inf: "aparecer", p: 2, t: "subjPres", why: "recomendar que + subjonctif" },
  { txt: "Espero que sus clientes ___ contentos con la estancia.", inf: "estar", p: 5, t: "subjPres", why: "esperar que + subjonctif" },
  { txt: "Creo que la guía ___ muy útil para usted.", inf: "ser", p: 2, t: "presente", why: "creer que (affirmatif) + indicatif" },
  { txt: "No creo que Booking ___ todos sus problemas.", inf: "resolver", p: 2, t: "subjPres", why: "no creer que (négatif) + subjonctif" },
  { txt: "Cuando ___ la nueva guía, le mando un ejemplar.", inf: "salir", p: 2, t: "subjPres", why: "cuando + action future → subjonctif" },
  { txt: "Cuando ___ (yo) a Tenerife, siempre visito a mis clientes.", inf: "ir", p: 0, t: "presente", why: "cuando + habitude → indicatif" },
  { txt: "Es importante que su web ___ en varios idiomas.", inf: "estar", p: 2, t: "subjPres", why: "es importante que + subjonctif" },
  { txt: "Es verdad que muchos franceses ___ Canarias en invierno.", inf: "visitar", p: 5, t: "presente", why: "es verdad que (certitude) + indicatif" },
  { txt: "Quiero que usted ___ nuestra propuesta con calma.", inf: "ver", p: 2, t: "subjPres", why: "querer que + subjonctif (deux sujets différents)" },
  { txt: "Le dejo mi tarjeta para que me ___ cuando quiera.", inf: "llamar", p: 2, t: "subjPres", why: "para que + subjonctif" },
  { txt: "Ojalá ___ buen tiempo este fin de semana.", inf: "hacer", p: 2, t: "subjPres", why: "ojalá + subjonctif" },
  { txt: "Sé que ustedes ___ mucho en temporada alta.", inf: "trabajar", p: 5, t: "presente", why: "saber que + indicatif" },
  { txt: "Dudo que sus clientes ___ el periódico local.", inf: "leer", p: 5, t: "subjPres", why: "dudar que + subjonctif" },
  { txt: "Me alegra que ___ (ustedes) tantas opiniones positivas.", inf: "tener", p: 5, t: "subjPres", why: "alegrarse de que + subjonctif" },
  { txt: "Busco un hotel que ___ cerca de la playa.", inf: "estar", p: 2, t: "subjPres", why: "antécédent inconnu (« un hotel » quelconque) → subjonctif" },
  { txt: "Tengo un cliente que ___ un hotel en Lanzarote.", inf: "tener", p: 2, t: "presente", why: "antécédent connu et réel → indicatif" },
  { txt: "Antes de que ___ la temporada, hay que publicar el anuncio.", inf: "empezar", p: 2, t: "subjPres", why: "antes de que + toujours subjonctif" },
  { txt: "Le aconsejo que ___ (usted) el pack con vídeo.", inf: "elegir", p: 2, t: "subjPres", why: "aconsejar que + subjonctif" },
  { txt: "Necesito que me ___ (usted) la información por correo.", inf: "mandar", p: 2, t: "subjPres", why: "necesitar que + subjonctif" },
  { txt: "Aunque Booking le ___ muchas reservas, cobra comisiones altas.", inf: "dar", p: 2, t: "presente", why: "aunque + fait réel reconnu → indicatif" },
  { txt: "No es necesario que ___ (usted) hoy mismo.", inf: "decidir", p: 2, t: "subjPres", why: "no es necesario que + subjonctif" },
  { txt: "Pienso que ___ (nosotros) trabajar juntos.", inf: "poder", p: 3, t: "presente", why: "pensar que (affirmatif) + indicatif" },
  { txt: "Es posible que el director ___ mañana.", inf: "venir", p: 2, t: "subjPres", why: "es posible que + subjonctif" },
  { txt: "Le mando el contrato para que lo ___ (usted).", inf: "firmar", p: 2, t: "subjPres", why: "para que + subjonctif" },
];

export const PHRASES_IMPARFAIT: Sentence[] = [
  { txt: "Si ___ (yo) más clientes en invierno, contrataría a alguien.", inf: "tener", p: 0, t: "subjImp", why: "si + hypothèse irréelle → subjonctif imparfait (+ conditionnel)" },
  { txt: "Me gustaría que ___ (nosotros) juntos el año que viene.", inf: "trabajar", p: 3, t: "subjImp", why: "me gustaría que + subjonctif imparfait" },
  { txt: "Si usted ___ en la guía, tendría más visibilidad.", inf: "aparecer", p: 2, t: "subjImp", why: "si + hypothèse → subjonctif imparfait" },
  { txt: "Quería que usted ___ nuestra nueva web.", inf: "ver", p: 2, t: "subjImp", why: "verbe principal au passé + que → subjonctif imparfait" },
  { txt: "Le pedí que me ___ (usted) el precio por escrito.", inf: "mandar", p: 2, t: "subjImp", why: "pedir (au passé) que → subjonctif imparfait" },
  { txt: "Si ___ (yo) usted, elegiría el pack con vídeo.", inf: "ser", p: 0, t: "subjImp", why: "si yo fuera usted… : subjonctif imparfait" },
  { txt: "Era importante que los clientes ___ la oferta antes del verano.", inf: "conocer", p: 5, t: "subjImp", why: "era importante que → subjonctif imparfait" },
  { txt: "Si sus clientes le ___ por Instagram, ¿qué les ofrecería?", inf: "buscar", p: 5, t: "subjImp", why: "si + hypothèse → subjonctif imparfait" },
  { txt: "Ojalá ___ (yo) más tiempo para visitar la isla.", inf: "tener", p: 0, t: "subjImp", why: "ojalá + souhait peu probable → subjonctif imparfait" },
  { txt: "Me pidió que ___ (yo) otra vez la semana próxima.", inf: "volver", p: 0, t: "subjImp", why: "pedir (au passé) que → subjonctif imparfait" },
  { txt: "Si la guía ___ en español, la vendería mejor.", inf: "estar", p: 2, t: "subjImp", why: "si + hypothèse → subjonctif imparfait" },
  { txt: "Esperaba que el director ___ a la reunión.", inf: "venir", p: 2, t: "subjImp", why: "esperar (au passé) que → subjonctif imparfait" },
  { txt: "Si ___ (usted) hoy, le hago un descuento.", inf: "firmar", p: 2, t: "presente", why: "si + condition réelle → indicatif présent (jamais de subjonctif présent après si)" },
  { txt: "Sabía que ustedes ___ muchos clientes franceses.", inf: "tener", p: 5, t: "imperfecto", why: "saber que (au passé) → indicatif imparfait" },
  { txt: "Nos dijo que ___ (él) muy contento con la guía.", inf: "estar", p: 2, t: "imperfecto", why: "rapporter un fait (decir que) → indicatif" },
  { txt: "Le recomendé que ___ (usted) un anuncio en la web.", inf: "poner", p: 2, t: "subjImp", why: "recomendar (au passé) que → subjonctif imparfait" },
];

export const PHRASES_PASSE: Sentence[] = [
  { txt: "Espero que ___ (usted) buen viaje.", inf: "tener", p: 2, t: "subjPerf", why: "action terminée + esperar que → subjonctif passé" },
  { txt: "Me alegra que ___ (ustedes) nuestra guía.", inf: "elegir", p: 5, t: "subjPerf", why: "alegrarse de que + action passée → subjonctif passé" },
  { txt: "No creo que ___ (ellos) la nueva web todavía.", inf: "ver", p: 5, t: "subjPerf", why: "no creer que + action passée → subjonctif passé" },
  { txt: "Es posible que el director ya ___.", inf: "salir", p: 2, t: "subjPerf", why: "es posible que + action passée → subjonctif passé" },
  { txt: "Cuando ___ (usted) el contrato, empezamos.", inf: "firmar", p: 2, t: "subjPerf", why: "cuando + action future accomplie → subjonctif passé" },
  { txt: "Me sorprende que nadie le ___ antes.", inf: "llamar", p: 2, t: "subjPerf", why: "sorprender que + action passée → subjonctif passé" },
];

export const LEVELS: Level[] = [
  { id: "c1", track: "conj", titre: "Présent · réguliers", desc: "-ar, -er, -ir", tenses: ["presente"], diffs: [1] },
  { id: "c2", track: "conj", titre: "Présent · irréguliers", desc: "e→ie, o→ue, -go, -zco, ser, ir…", tenses: ["presente"], diffs: [2, 3] },
  { id: "c3", track: "conj", titre: "Passé composé", desc: "he hablado, participes irréguliers", tenses: ["perfecto"], diffs: [1, 2, 3] },
  { id: "c4", track: "conj", titre: "Passé simple · réguliers", desc: "Pretérito indefinido", tenses: ["indefinido"], diffs: [1, 2] },
  { id: "c5", track: "conj", titre: "Passé simple · irréguliers", desc: "tuve, hice, dije, fui…", tenses: ["indefinido"], diffs: [2, 3] },
  { id: "c6", track: "conj", titre: "Imparfait", desc: "hablaba, comía, era, iba", tenses: ["imperfecto"], diffs: [1, 2, 3] },
  { id: "c7", track: "conj", titre: "Futur et conditionnel", desc: "tendré, haría, podríamos…", tenses: ["futuro", "condicional"], diffs: [1, 2, 3] },
  { id: "c8", track: "conj", titre: "Tous les temps", desc: "Mélange de l'indicatif", tenses: ["presente", "indefinido", "imperfecto", "futuro", "condicional", "perfecto", "pluscuam"], diffs: [1, 2, 3] },

  { id: "s1", track: "subj", titre: "Subjonctif présent · réguliers", desc: "hable, coma, viva", tenses: ["subjPres"], diffs: [1] },
  { id: "s2", track: "subj", titre: "Subjonctif présent · irréguliers", desc: "tenga, pueda, sea, vaya…", tenses: ["subjPres"], diffs: [2, 3] },
  { id: "s3", track: "subj", titre: "Subjonctif ou indicatif ?", desc: "Phrases de vente, au présent", sentences: PHRASES_PRESENT },
  { id: "s4", track: "subj", titre: "Subjonctif imparfait", desc: "hablara, tuviera, fuera…", tenses: ["subjImp"], diffs: [1, 2, 3] },
  { id: "s5", track: "subj", titre: "Si tuviera… / quería que…", desc: "Phrases au subjonctif imparfait", sentences: PHRASES_IMPARFAIT },
  { id: "s6", track: "subj", titre: "Grand mélange", desc: "Présent, imparfait, passé, indicatif", sentences: [...PHRASES_PRESENT, ...PHRASES_IMPARFAIT, ...PHRASES_PASSE] },
];
