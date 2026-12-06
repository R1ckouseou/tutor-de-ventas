export type Phase = {
  id: number;
  titre: string; // français, pour l'interface
  titulo: string; // espagnol
  minutes: number;
  objectif: string; // ce que le vendeur cherche à obtenir (pour le prompt)
  preguntas: string[];
};

export const PHASES: Phase[] = [
  {
    id: 0,
    titre: "Ouverture",
    titulo: "Apertura",
    minutes: 3,
    objectif: "Crear confianza: el vendedor hace hablar al dueño sobre la historia y lo que hace único su establecimiento.",
    preguntas: [
      "Antes de empezar, cuénteme cómo nació este establecimiento.",
      "¿Qué hace que su establecimiento sea diferente de lo que se encuentra en la zona?",
    ],
  },
  {
    id: 1,
    titre: "L'interlocuteur et ses projets",
    titulo: "El interlocutor y sus proyectos",
    minutes: 5,
    objectif: "Entender el papel del interlocutor, quién decide las inversiones, sus proyectos a 2-3 años y los obstáculos.",
    preguntas: [
      "¿Cuál es su papel en el día a día? ¿A qué dedica más tiempo?",
      "Aparte de usted, ¿quién participa en las decisiones importantes, sobre todo en las inversiones?",
      "¿Dónde ve el establecimiento dentro de dos o tres años?",
      "¿Qué proyectos tiene en marcha o en preparación (reforma, nueva oferta, ampliación, sello de calidad…)?",
      "¿Qué podría impedir que lo consiga?",
    ],
  },
  {
    id: 2,
    titre: "Structure et mécanismes",
    titulo: "Estructura y funcionamiento",
    minutes: 5,
    objectif: "Conocer la organización, quién lleva la comercialización, cómo funciona una reserva y qué socios tiene.",
    preguntas: [
      "¿Cómo está organizado hoy el establecimiento (equipo, capacidad, temporadas de apertura)?",
      "¿Quién se encarga de la comercialización y la comunicación? ¿Con qué medios?",
      "¿Cómo funciona una reserva, desde el primer contacto hasta la llegada del cliente?",
      "¿Con qué socios trabaja (agencias, turoperadores, oficinas de turismo, plataformas)? ¿Qué le aportan? ¿Cuánto le cuestan?",
    ],
  },
  {
    id: 3,
    titre: "Chiffre d'affaires et clientèle",
    titulo: "Facturación y clientela",
    minutes: 8,
    objectif: "Conocer el cliente tipo, la parte francófona, la estacionalidad, el reparto venta directa / plataformas / agencias y el peso de las comisiones.",
    preguntas: [
      "¿Cómo describiría a su cliente tipo? ¿De dónde viene, cómo viaja, qué busca?",
      "¿Qué parte representa la clientela francófona (Francia, Bélgica, Suiza, Canadá, diáspora, residentes)?",
      "¿Cómo se reparte su actividad a lo largo del año? ¿Cuáles son sus meses difíciles?",
      "Si miramos sus reservas, ¿qué parte viene de la venta directa, qué parte de las plataformas (Booking, Expedia, Airbnb…) y qué parte de las agencias?",
      "¿Qué suponen para usted las comisiones de las plataformas? ¿Cómo vive esa dependencia?",
      "Según le cuentan sus clientes, ¿cómo le descubrieron?",
      "¿Qué tipo de cliente le gustaría que viniera más? ¿Por qué ese?",
      "Si mañana tuviera un 20 % más de clientes en temporada baja, ¿qué cambiaría concretamente para usted?",
    ],
  },
  {
    id: 4,
    titre: "Communication",
    titulo: "Comunicación",
    minutes: 7,
    objectif: "Saber cómo se da a conocer, qué funciona, su presencia online, qué representa una guía reconocida y su presupuesto.",
    preguntas: [
      "Hoy en día, ¿cómo da a conocer el establecimiento?",
      "De todas esas acciones, ¿cuáles funcionan de verdad? ¿Cómo lo sabe?",
      "¿Qué ha probado ya que no le funcionó?",
      "¿Cómo está su presencia en internet: web, Google, redes sociales, opiniones de clientes? Sinceramente, ¿qué piensa de ella?",
      "Cuando un viajero busca «[tipo de establecimiento] + [destino]», ¿dónde cree que aparece usted?",
      "¿Qué significa para usted que le recomiende una guía de viaje reconocida?",
      "¿Qué presupuesto dedica cada año a la comunicación, o cuánto estaría dispuesto a invertir si el retorno estuviera a la altura?",
    ],
  },
  {
    id: 5,
    titre: "Synthèse et validation",
    titulo: "Síntesis y validación",
    minutes: 5,
    objectif: "El vendedor resume lo dicho con las palabras del cliente y le hace elegir el punto más urgente.",
    preguntas: [
      "Si le he entendido bien… (resumir con sus palabras) ¿Es así? ¿Se me olvida algo importante?",
      "De estos tres puntos, ¿cuál es el más urgente para usted?",
    ],
  },
  {
    id: 6,
    titre: "Présentation et closing",
    titulo: "Presentación y cierre",
    minutes: 7,
    objectif: "El vendedor presenta una solución ligada a los 3 puntos, propone dos opciones concretas, cierra, organiza el seguimiento y pide recomendaciones.",
    preguntas: [
      "Tenemos entonces una solución que [punto 1], [punto 2] y [punto 3]. ¿Con qué fórmula empezamos: la opción A o la B?",
      "¿Cómo le gustaría que trabajáramos juntos para que pueda medir los resultados?",
      "¿Quién más de su entorno podría estar interesado?",
    ],
  },
];

export const PHASE_COMPLETE = -1; // rendez-vous complet
