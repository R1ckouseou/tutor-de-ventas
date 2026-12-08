import { anthropic, checkAuth, isMock } from "@/lib/server";

export const maxDuration = 30;

const SYSTEM = `Eres un profesor de español de España que corrige EN DIRECTO una sola frase oral de Eric (francés, nivel B1-B2) durante una conversación de ventas.
- Señala solo errores reales: conjugación, subjuntivo, concordancia, género, preposiciones, ser/estar, por/para, vocabulario incorrecto, galicismos (ej. "realizar" por "darse cuenta", "soy venido").
- La frase viene de un reconocimiento de voz: ignora puntuación, mayúsculas, tildes y pequeños fallos evidentes de transcripción.
- Máximo 3 errores, los más importantes. "regle" en francés, una línea corta.
- Si la frase es correcta pero poco natural o muy francesa, propón en "mieux" cómo lo diría un español. Si ya es natural, deja "mieux" vacío.
- "ok" es true si no hay ningún error.`;

const TOOL = {
  name: "guardar_correccion",
  description: "Guarda la corrección de la frase.",
  input_schema: {
    type: "object",
    properties: {
      ok: { type: "boolean" },
      erreurs: {
        type: "array",
        items: {
          type: "object",
          properties: {
            dit: { type: "string", description: "El fragmento erróneo tal como lo dijo." },
            correct: { type: "string", description: "El fragmento corregido." },
            regle: { type: "string", description: "Regla en francés, una línea." },
          },
          required: ["dit", "correct", "regle"],
        },
      },
      mieux: { type: "string", description: "Frase completa más natural, o vacío." },
    },
    required: ["ok", "erreurs", "mieux"],
  },
};

export async function POST(req: Request) {
  const denied = checkAuth(req);
  if (denied) return denied;

  const { sentence, context } = (await req.json()) as { sentence?: string; context?: string };
  const s = String(sentence ?? "").slice(0, 1500).trim();
  if (s.split(/\s+/).length < 2) return Response.json({ ok: true, erreurs: [], mieux: "" });

  if (isMock()) {
    return /espero que .*tiene/i.test(s)
      ? Response.json({
          ok: false,
          erreurs: [{ dit: "espero que tiene", correct: "espero que tenga", regle: "Après « esperar que », subjonctif." }],
          mieux: "",
        })
      : Response.json({ ok: true, erreurs: [], mieux: "" });
  }

  const r = await anthropic({
    max_tokens: 800,
    system: SYSTEM,
    tools: [TOOL],
    tool_choice: { type: "tool", name: "guardar_correccion" },
    messages: [
      {
        role: "user",
        content: `${context ? `Lo que acaba de decir su interlocutor: "${String(context).slice(0, 800)}"\n\n` : ""}Frase de Eric: "${s}"`,
      },
    ],
  }, req);
  if (!r.ok) return Response.json({ error: `Anthropic ${r.status}` }, { status: 502 });

  const data = (await r.json()) as { content?: { type: string; input?: Record<string, unknown> }[] };
  const raw = data.content?.find((b) => b.type === "tool_use")?.input ?? {};
  const erreurs = (Array.isArray(raw.erreurs) ? raw.erreurs : [])
    .map((e: Record<string, unknown>) => ({ dit: String(e?.dit ?? ""), correct: String(e?.correct ?? ""), regle: String(e?.regle ?? "") }))
    .filter((e) => e.correct && e.dit.toLowerCase().trim() !== e.correct.toLowerCase().trim())
    .slice(0, 3);
  return Response.json({ ok: erreurs.length === 0, erreurs, mieux: String(raw.mieux ?? "").trim() });
}
