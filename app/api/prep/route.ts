import { prepContext, type SessionConfig } from "@/lib/prompts";
import { anthropic, checkAuth, isMock } from "@/lib/server";

export const maxDuration = 30;

const SYSTEM = `Preparas a Eric (francés, nivel B1-B2 oxidado, vendedor de Petit Futé) para una conversación oral en español de España que empieza en 3 minutos.
Dale solo lo más útil para ESTA situación, en español peninsular natural y hablado (nada de español de manual):
- "objectif": en francés, 1 o 2 frases: qué debe conseguir y en qué fijarse.
- "vocabulaire": 8 palabras o expresiones clave de la situación, con traducción al francés.
- "phrases": 4 frases listas para usar en la conversación, con traducción; al menos una con subjuntivo y, si encaja, una para arrancar o hacer la transición.
- "piege": en francés, la trampa típica de un francófono en esta situación (galicismo, falso amigo, estructura), con la forma correcta en español.
- "echauffement": una pregunta corta en español que Eric responderá en voz alta para calentar.
Varía el contenido cada vez: no repitas siempre lo más obvio.`;

const pair = { type: "object", properties: { es: { type: "string" }, fr: { type: "string" } }, required: ["es", "fr"] };
const TOOL = {
  name: "guardar_preparacion",
  description: "Guarda la preparación.",
  input_schema: {
    type: "object",
    properties: {
      objectif: { type: "string" },
      vocabulaire: { type: "array", items: pair },
      phrases: { type: "array", items: pair },
      piege: { type: "string" },
      echauffement: { type: "string" },
    },
    required: ["objectif", "vocabulaire", "phrases", "piege", "echauffement"],
  },
};

const MOCK = {
  objectif: "Faire parler le gérant de son histoire et de ce qui rend son établissement unique, sans rien vendre encore.",
  vocabulaire: [
    { es: "la casa rural", fr: "le gîte" },
    { es: "la temporada baja", fr: "la basse saison" },
    { es: "el boca a boca", fr: "le bouche-à-oreille" },
    { es: "la reserva directa", fr: "la réservation directe" },
  ],
  phrases: [
    { es: "Cuénteme cómo empezó todo.", fr: "Racontez-moi comment tout a commencé." },
    { es: "Me encantaría que me enseñara las habitaciones.", fr: "J'adorerais que vous me montriez les chambres." },
  ],
  piege: "« Je me rends compte » se dit « me doy cuenta », pas « realizo ».",
  echauffement: "¿Qué es lo que más le gusta de su trabajo?",
};

export async function POST(req: Request) {
  const denied = checkAuth(req);
  if (denied) return denied;
  const { cfg } = (await req.json()) as { cfg: SessionConfig };
  if (isMock()) return Response.json(MOCK);

  const r = await anthropic({
    max_tokens: 1500,
    system: SYSTEM,
    tools: [TOOL],
    tool_choice: { type: "tool", name: "guardar_preparacion" },
    messages: [{ role: "user", content: `Situación:\n${prepContext(cfg)}` }],
  }, req);
  if (!r.ok) return Response.json({ error: `Anthropic ${r.status}` }, { status: 502 });

  const data = (await r.json()) as { content?: { type: string; input?: Record<string, unknown> }[] };
  const raw = data.content?.find((b) => b.type === "tool_use")?.input ?? {};
  const pairs = (v: unknown) =>
    (Array.isArray(v) ? v : [])
      .map((x: Record<string, unknown>) => ({ es: String(x?.es ?? ""), fr: String(x?.fr ?? "") }))
      .filter((x) => x.es);
  return Response.json({
    objectif: String(raw.objectif ?? ""),
    vocabulaire: pairs(raw.vocabulaire).slice(0, 10),
    phrases: pairs(raw.phrases).slice(0, 6),
    piege: String(raw.piege ?? ""),
    echauffement: String(raw.echauffement ?? ""),
  });
}
