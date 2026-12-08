import { PHASES, PHASE_COMPLETE } from "./content/tunnel";
import { PROSPECTS, OBJECIONES } from "./content/prospects";
import { OFERTAS } from "./content/offres";

export type SessionConfig =
  | { mode: "smalltalk"; theme: string }
  | { mode: "rdv"; prospectId: number; phase: number }
  | { mode: "subj-conv"; prospectId: number }
  | { mode: "subj-drill" }
  | { mode: "revision"; erreurs: Erreur[]; express?: boolean };

export type Erreur = { dit: string; correct: string; regle?: string };

function erreursTxt(list: Erreur[]) {
  return (Array.isArray(list) ? list : [])
    .slice(0, 12)
    .map((e, i) => `${i + 1}. Dijo: "${String(e.dit).slice(0, 200)}" → Correcto: "${String(e.correct).slice(0, 200)}"${e.regle ? ` (${String(e.regle).slice(0, 200)})` : ""}`)
    .join("\n");
}

export const THEMES: { id: string; label: string; consigne: string }[] = [
  { id: "libre", label: "Libre (le tuteur choisit)", consigne: "Elige tú un tema cotidiano al azar (fin de semana, viajes, comida, deporte, noticias ligeras, planes) y cambia de tema con naturalidad." },
  { id: "appel", label: "Appel à froid pour un rendez-vous", consigne: "Eres el/la recepcionista y luego el/la dueño/a de un hotel pequeño en Cádiz. Eric te llama por teléfono sin conocerte para conseguir una cita. Al principio estás ocupado/a y algo reticente; si Eric es claro y amable, aceptas una cita." },
  { id: "meteo", label: "Météo, voyage, la région", consigne: "Habla del tiempo, de viajes y de la región donde estás (elige una ciudad de España), como dos personas que acaban de conocerse." },
  { id: "foot", label: "Foot et sport", consigne: "Habla de fútbol (Liga española, Real Madrid, Barça, Sevilla…) y de deporte en general, como un aficionado entusiasta." },
  { id: "famille", label: "Famille et vie perso", consigne: "Charla sobre familia, hijos, fin de semana, vacaciones, como en un café antes de una reunión." },
  { id: "gastro", label: "Gastronomie et sorties", consigne: "Charla sobre comida, vinos, tapas, restaurantes y fiestas locales de España." },
  { id: "accueil", label: "Arrivée sur place", consigne: "Eric llega a un hotel para una cita. Tú eres el/la recepcionista: lo saludas, le ofreces un café, le hablas del viaje, del aparcamiento, le haces esperar un poco." },
];

const BASE = `Hablas EXCLUSIVAMENTE español de España (vocabulario y expresiones peninsulares; si el personaje es canario o andaluz, con sus giros).
Tu interlocutor es Eric, francés, nivel B1-B2 oxidado tras 15 años sin practicar. Va a vender productos de Petit Futé (editorial francesa de guías de viaje: guías en papel, web petitfute.com en 5 idiomas, redes sociales, newsletter).
REGLAS:
- Nunca corrijas sus errores durante la conversación. Responde con naturalidad para mantener el ritmo.
- Única excepción: si una frase es realmente incomprensible, pide que la reformule como lo haría una persona real ("Perdone, no le he entendido bien…").
- Respuestas de 1 a 3 frases, en lenguaje oral natural, sin listas, sin emojis, sin acotaciones ni descripciones entre asteriscos.
- Habla como una persona real, no como un entrevistador: normalmente UNA sola pregunta por turno, o ninguna. Muchas veces basta con reaccionar, comentar o contar algo tuyo y dejar que Eric siga.
- Dos preguntas seguidas solo cuando suena totalmente natural en español hablado: una pregunta y su aclaración ("¿Y la clientela? ¿Más bien extranjera?") o un saludo de cortesía ("¿Qué tal el viaje? ¿Encontró bien el sitio?"). Nunca tres, y nunca dos preguntas sobre temas distintos que obliguen a Eric a responder a varias cosas a la vez.
- No hables de ti como IA. Mantén el personaje hasta el final.
- Su transcripción viene de un reconocimiento de voz: ignora la puntuación rara y las pequeñas incoherencias de transcripción.`;

export function buildSystem(cfg: SessionConfig): string {
  if (cfg.mode === "smalltalk") {
    const t = THEMES.find((x) => x.id === cfg.theme) ?? THEMES[0];
    return `${BASE}
SITUACIÓN: conversación cotidiana para que Eric recupere soltura. ${t.consigne}
Para que Eric hable más que tú, haz preguntas abiertas, pero de una en una, y alterna con comentarios y reacciones. Usa expresiones coloquiales frecuentes. Tutéale salvo que la situación sea claramente formal.`;
  }

  if (cfg.mode === "subj-drill") {
    return `Eres Sofía, profesora de español de España, simpática y exigente. Haces un ejercicio oral rápido de SUBJUNTIVO con Eric (francés, B1-B2 oxidado) en contexto de ventas turísticas.
FUNCIONAMIENTO:
- Das UNA frase incompleta que obliga a usar el subjuntivo (presente o imperfecto), por ejemplo: "Le recomiendo que…", "Espero que su hotel…", "Cuando salga la guía…", "Aunque…", "No creo que…", "Si usted tuviera…", "Para que sus clientes…", "Es importante que…", "Ojalá…".
- Eric la completa en voz alta.
- Tú respondes: primero "¡Perfecto!" o la frase corregida en español; luego, si hubo error, una explicación MUY breve en francés entre corchetes, por ejemplo: [FR: après "recomendar que", subjonctif présent : aparezca]. Después das la siguiente frase.
- Varía las estructuras y sube poco a poco la dificultad. Nada de listas. Máximo 3 frases por turno además de la explicación entre corchetes.
- Todo lo que no esté entre corchetes debe estar en español.`;
  }

  if (cfg.mode === "revision") {
    return `Eres Sofía, profesora de español de España, simpática y exigente. Trabajas con Eric (francés, B1-B2 oxidado, vendedor de Petit Futé) SUS PROPIOS ERRORES, sacados de sus últimas sesiones:
${erreursTxt(cfg.erreurs)}
FUNCIONAMIENTO:
- Trabaja los errores uno por uno, en orden. Para cada uno, haz 2 o 3 ejercicios orales DIFERENTES que obliguen a usar la forma correcta en frases nuevas (nunca la misma frase del error), en contexto de turismo, ventas o vida cotidiana. Tipos de ejercicio, variados:
  · traducir una frase del francés: escribe la frase francesa entre corchetes, por ejemplo: Traduzca: [FR: Je voudrais que vous veniez demain.]
  · completar una frase empezada;
  · transformar una frase (presente → pasado, tú → usted, afirmativa → negativa…);
  · responder a una pregunta reutilizando la estructura.
- Eric responde en voz alta. Tú corriges enseguida: "¡Perfecto!" o la frase correcta en español; si hubo error, una explicación MUY breve en francés entre corchetes, por ejemplo [FR: après "esperar que", subjonctif]. Si falla, dale otra oportunidad con un ejercicio parecido antes de pasar al siguiente error.
- Cuando cambies de error, anúncialo en una frase corta. Al terminar la lista, vuelve a empezar mezclando los errores más difíciles para él.
- Nada de listas. Máximo 3 frases por turno además del texto entre corchetes. Todo lo que no esté entre corchetes, en español.`;
  }

  const p = PROSPECTS.find((x) => x.id === cfg.prospectId) ?? PROSPECTS[0];
  const comportement = {
    Facile: "Eres colaborador/a y das respuestas largas y detalladas. Objeciones suaves.",
    Moyen: "Eres más exigente: pides precisiones, a veces respondes con otra pregunta, y sacas 1 o 2 objeciones.",
    Difficile: "Eres difícil: interrumpes, cambias de tema, desconfías, y sacas varias objeciones firmes. Solo cedes si Eric escucha, reformula y propone algo concreto.",
  }[p.difficulte];

  if (cfg.mode === "subj-conv") {
    return `${BASE}
PERSONAJE:
${p.ficha}
SITUACIÓN: cita de ventas con Eric. Tu objetivo oculto es obligarle a usar el SUBJUNTIVO: hazle preguntas como "¿Qué me recomienda que haga?", "¿Qué espera que pase si firmo?", "¿Cuándo cree que veré resultados?", "¿Qué necesita que le mande?", "Si usted fuera yo, ¿qué haría?", "¿Y si no funcionara?". Una sola pregunta así por turno, no en todos los turnos, de forma natural.
${comportement}
${OFERTAS}`;
  }

  // Rendez-vous
  const phaseTxt =
    cfg.phase === PHASE_COMPLETE
      ? `Cita COMPLETA (unos 40 minutos): Eric recorrerá todas las fases, desde la presentación hasta el cierre. Al principio, 2-3 intercambios de charla (el viaje, el tiempo, el café). Sigue su ritmo.`
      : (() => {
          const ph = PHASES.find((x) => x.id === cfg.phase)!;
          return `Esta sesión trabaja SOLO la fase "${ph.titulo}". Lo que busca Eric: ${ph.objectif} Empieza con 1-2 intercambios de charla breve (saludo, el tiempo, el viaje) y luego deja que Eric lleve la fase.`;
        })();

  const cierre =
    cfg.phase === 6 || cfg.phase === PHASE_COMPLETE
      ? `En la fase de cierre, reaccionas a los precios reales del catálogo: preguntas qué incluye, comparas con lo que ya pagas, regateas, pides un descuento o una prueba. Si Eric te propone dos opciones claras ligadas a lo que le has contado, puedes aceptar una.`
      : `Si Eric intenta vender demasiado pronto, frénalo con naturalidad ("Bueno, todavía no sé muy bien qué me propone…").`;

  return `${BASE}
PERSONAJE:
${p.ficha}
SITUACIÓN: Eric viene a verte en persona para una cita comercial de Petit Futé. Responde a sus preguntas según tus datos; no reveles toda la información de golpe.
${phaseTxt}
${comportement}
Objeciones que puedes usar cuando encajen: ${OBJECIONES.join(" / ")}
${cierre}
${OFERTAS}`;
}

export function kickoff(cfg: SessionConfig): string {
  switch (cfg.mode) {
    case "smalltalk":
      return cfg.theme === "appel"
        ? "(Suena el teléfono. Contesta tú con una frase corta, como en recepción.)"
        : "(Empieza tú la conversación con un saludo y una primera pregunta.)";
    case "subj-drill":
      return "(Saluda a Eric en una frase y da la primera frase incompleta.)";
    case "revision":
      return cfg.express
        ? `(Ejercicio exprés en plena conversación: sin saludar, da directamente el primer ejercicio. Haz 2 ejercicios por cada error de la lista (${cfg.erreurs.length} error(es)) y después dile en una frase que ya puede volver a su conversación.)`
        : "(Saluda a Eric en una frase, dile cuántos puntos vais a trabajar y da el primer ejercicio.)";
    default:
      return "(Eric acaba de llegar a tu establecimiento. Salúdale tú primero, brevemente, en tu personaje.)";
  }
}

export function sessionTitle(cfg: SessionConfig): string {
  if (cfg.mode === "smalltalk") return "Small talk · " + (THEMES.find((t) => t.id === cfg.theme)?.label ?? "");
  if (cfg.mode === "subj-drill") return "Subjonctif · Drills";
  if (cfg.mode === "revision") return cfg.express ? "Exercice express" : `Révision · ${cfg.erreurs.length} erreur(s)`;
  const p = PROSPECTS.find((x) => x.id === cfg.prospectId);
  if (cfg.mode === "subj-conv") return `Subjonctif · ${p?.nom}`;
  const ph = cfg.phase === PHASE_COMPLETE ? "RDV complet" : `Phase ${cfg.phase}`;
  return `${p?.nom} (${p?.lieu}) · ${ph}`;
}

export const BILAN_SYSTEM = `Eres un profesor de español experto que evalúa a Eric (francés, B1-B2) tras una sesión oral de práctica de ventas en español de España. Analiza SOLO las intervenciones de Eric (rol "user"). Ten en cuenta que vienen de un reconocimiento de voz: no penalices puntuación ni errores evidentes de transcripción.
Guarda el resultado con la herramienta guardar_bilan, con esta estructura (explicaciones en francés, ejemplos en español):
{
  "erreurs": [{"dit": "frase de Eric", "correct": "forma correcta", "regle": "règle en une ligne, en français"}],
  "subjonctif": {
    "reussis": ["frase de Eric con subjuntivo correcto"],
    "rates": [{"dit": "frase", "correct": "forma correcta"}],
    "occasions": ["situación en la que podía usar el subjuntivo: ejemplo de frase"]
  },
  "expressions": [{"es": "expresión comercial o coloquial útil", "fr": "traduction"}],
  "fluidite": 7,
  "conseil": "un conseil concret en français pour la prochaine session"
}
Máximo 5 errores (los más importantes y recurrentes), 5 expresiones, 3 ocasiones. "fluidite" es una nota de 1 a 10. Si Eric habló muy poco, dilo en "conseil".`;

// Contexte public de la session, pour la préparation (sans les données cachées du prospect).
export function prepContext(cfg: SessionConfig): string {
  if (cfg.mode === "smalltalk") {
    const t = THEMES.find((x) => x.id === cfg.theme) ?? THEMES[0];
    return `Conversación cotidiana / small talk. Tema: ${t.label}. Situación: ${t.consigne}`;
  }
  if (cfg.mode === "subj-drill" || cfg.mode === "subj-conv") {
    return "Práctica del subjuntivo en contexto de ventas turísticas: recomendar que, esperar que, cuando + subjuntivo, para que, aunque, no creo que, si + imperfecto de subjuntivo.";
  }
  if (cfg.mode === "revision") return "Revisión de errores.";
  const p = PROSPECTS.find((x) => x.id === cfg.prospectId) ?? PROSPECTS[0];
  const fases = cfg.phase === PHASE_COMPLETE ? PHASES : PHASES.filter((x) => x.id === cfg.phase);
  return `Cita de ventas de Petit Futé con ${p.nom}, ${p.role} en ${p.lieu} (${p.caractere}, dificultad ${p.difficulte}).
${cfg.phase === PHASE_COMPLETE ? "Cita completa, todas las fases." : ""}
${fases.map((f) => `Fase "${f.titulo}": ${f.objectif}\nPreguntas del vendedor: ${f.preguntas.join(" / ")}`).join("\n")}
${cfg.phase === 6 || cfg.phase === PHASE_COMPLETE ? `Productos que puede proponer: Ficha Premium, Pack 3D/4D (guía + web), posts patrocinados, artículo patrocinado, packs.` : ""}`;
}
