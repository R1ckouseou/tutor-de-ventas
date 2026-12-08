import { BILAN_SYSTEM } from "@/lib/prompts";
import { anthropic, checkAuth, cleanMessages, isMock } from "@/lib/server";

export const maxDuration = 60;

const MOCK_BILAN = {
  erreurs: [
    { dit: "Espero que usted tiene más clientes", correct: "Espero que usted tenga más clientes", regle: "Après « esperar que », subjonctif." },
    { dit: "Soy venido para presentar", correct: "He venido para presentarle", regle: "« venir » se conjugue avec « haber » au passé composé." },
  ],
  subjonctif: {
    reussis: ["Le recomiendo que aparezca en la guía."],
    rates: [{ dit: "Cuando sale la guía", correct: "Cuando salga la guía" }],
    occasions: ["Pour conclure : «Me gustaría que trabajáramos juntos»."],
  },
  expressions: [
    { es: "¿Le parece bien si…?", fr: "Ça vous va si… ?" },
    { es: "sin compromiso", fr: "sans engagement" },
  ],
  fluidite: 6,
  conseil: "Pose des questions plus courtes et laisse le prospect parler.",
};

export async function POST(req: Request) {
  const denied = checkAuth(req);
  if (denied) return denied;

  const { messages } = (await req.json()) as { messages: unknown };
  const msgs = cleanMessages(messages, false);
  const userTurns = msgs.filter((m) => m.role === "user").length;
  if (userTurns < 2) {
    return Response.json({ error: "Session trop courte pour un bilan" }, { status: 400 });
  }

  if (isMock()) return Response.json(MOCK_BILAN);

  const transcript = msgs
    .map((m) => `${m.role === "user" ? "ERIC" : "INTERLOCUTOR"}: ${m.content}`)
    .join("\n");

  const r = await anthropic({
    max_tokens: 4000,
    system: BILAN_SYSTEM,
    tools: [BILAN_TOOL],
    tool_choice: { type: "tool", name: "guardar_bilan" },
    messages: [{ role: "user", content: `Transcripción de la sesión:\n\n${transcript}\n\nGuarda el bilan con la herramienta guardar_bilan.` }],
  }, req);

  if (!r.ok) {
    const err = await r.text();
    return Response.json({ error: `Anthropic ${r.status}: ${err.slice(0, 300)}` }, { status: 502 });
  }

  const data = (await r.json()) as {
    content?: { type: string; text?: string; input?: unknown }[];
    stop_reason?: string;
  };
  let raw: unknown = (data.content ?? []).find((b) => b.type === "tool_use")?.input;
  if (!raw) {
    // Secours : JSON dans un bloc texte.
    const text = (data.content ?? []).map((b) => b.text ?? "").join("");
    try {
      raw = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
    } catch {
      return Response.json(
        { error: `Bilan illisible (${data.stop_reason ?? "?"}). Réessaie.` },
        { status: 502 },
      );
    }
  }
  return Response.json(normalize(raw));
}

const str = (v: unknown) => (typeof v === "string" ? v : v == null ? "" : String(v));
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const obj = (v: unknown): Record<string, unknown> => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});

// Garantit la forme attendue par l'écran de bilan, même si le modèle oublie un champ.
function normalize(raw: unknown) {
  const b = obj(raw);
  const s = obj(b.subjonctif);
  const n = Number(b.fluidite);
  return {
    erreurs: arr(b.erreurs).map((e) => ({ dit: str(obj(e).dit), correct: str(obj(e).correct), regle: str(obj(e).regle) })),
    subjonctif: {
      reussis: arr(s.reussis).map(str),
      rates: arr(s.rates).map((e) => ({ dit: str(obj(e).dit), correct: str(obj(e).correct) })),
      occasions: arr(s.occasions).map(str),
    },
    expressions: arr(b.expressions).map((e) => ({ es: str(obj(e).es), fr: str(obj(e).fr) })),
    fluidite: Number.isFinite(n) ? Math.max(1, Math.min(10, Math.round(n))) : 5,
    conseil: str(b.conseil),
  };
}

const pair = (a: string, b: string) => ({
  type: "object",
  properties: { [a]: { type: "string" }, [b]: { type: "string" } },
  required: [a, b],
});

const BILAN_TOOL = {
  name: "guardar_bilan",
  description: "Guarda el bilan de la sesión de Eric.",
  input_schema: {
    type: "object",
    properties: {
      erreurs: {
        type: "array",
        description: "Máximo 5 errores, los más importantes.",
        items: {
          type: "object",
          properties: { dit: { type: "string" }, correct: { type: "string" }, regle: { type: "string", description: "En francés, una línea." } },
          required: ["dit", "correct", "regle"],
        },
      },
      subjonctif: {
        type: "object",
        properties: {
          reussis: { type: "array", items: { type: "string" } },
          rates: { type: "array", items: pair("dit", "correct") },
          occasions: { type: "array", items: { type: "string" }, description: "Máximo 3, en francés con el ejemplo en español." },
        },
        required: ["reussis", "rates", "occasions"],
      },
      expressions: { type: "array", description: "Máximo 5.", items: pair("es", "fr") },
      fluidite: { type: "integer", description: "Nota de 1 a 10." },
      conseil: { type: "string", description: "Un consejo concreto, en francés." },
    },
    required: ["erreurs", "subjonctif", "expressions", "fluidite", "conseil"],
  },
};
