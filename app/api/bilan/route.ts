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
    max_tokens: 2000,
    temperature: 0.2,
    system: BILAN_SYSTEM,
    messages: [{ role: "user", content: `Transcripción de la sesión:\n\n${transcript}\n\nDevuelve solo el JSON.` }],
  });

  if (!r.ok) {
    const err = await r.text();
    return Response.json({ error: `Anthropic ${r.status}: ${err.slice(0, 300)}` }, { status: 502 });
  }

  const data = (await r.json()) as { content?: { type: string; text?: string }[] };
  const text = (data.content ?? []).map((b) => b.text ?? "").join("");
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  try {
    return Response.json(JSON.parse(text.slice(start, end + 1)));
  } catch {
    return Response.json({ error: "Bilan illisible, réessaie." }, { status: 502 });
  }
}
