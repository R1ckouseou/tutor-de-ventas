import { buildSystem, type SessionConfig } from "@/lib/prompts";
import { anthropic, checkAuth, cleanMessages, isMock } from "@/lib/server";

export const maxDuration = 60;

const MOCK_REPLIES = [
  "¡Hola, buenos días! Pase, pase, siéntese. ¿Qué tal el viaje? ¿Le apetece un café?",
  "Pues mire, esto empezó hace muchos años, era la casa de mi abuelo. ¿Y usted de dónde viene exactamente?",
  "Ya, ya… pero le digo una cosa: con Booking nos va bastante bien. ¿Qué me propone usted que no tenga ya?",
];

export async function POST(req: Request) {
  const denied = checkAuth(req);
  if (denied) return denied;

  const { cfg, messages } = (await req.json()) as { cfg: SessionConfig; messages: unknown };
  const msgs = cleanMessages(messages);
  if (!msgs.length) return Response.json({ error: "Aucun message" }, { status: 400 });

  const encoder = new TextEncoder();

  if (isMock()) {
    const text = MOCK_REPLIES[Math.floor(msgs.length / 2) % MOCK_REPLIES.length];
    const stream = new ReadableStream({
      async start(c) {
        for (const w of text.split(/(?<= )/)) {
          c.enqueue(encoder.encode(w));
          await new Promise((r) => setTimeout(r, 30));
        }
        c.close();
      },
    });
    return new Response(stream, { headers: { "content-type": "text/plain; charset=utf-8" } });
  }

  const upstream = await anthropic({
    max_tokens: 400,
    temperature: 0.8,
    system: buildSystem(cfg),
    messages: msgs,
    stream: true,
  });

  if (!upstream.ok || !upstream.body) {
    const err = await upstream.text();
    return Response.json({ error: `Anthropic ${upstream.status}: ${err.slice(0, 300)}` }, { status: 502 });
  }

  // Convertit le flux SSE d'Anthropic en texte brut.
  const reader = upstream.body.getReader();
  const decoder = new TextDecoder();
  const stream = new ReadableStream({
    async start(c) {
      let buf = "";
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += decoder.decode(value, { stream: true });
          let idx;
          while ((idx = buf.indexOf("\n")) >= 0) {
            const line = buf.slice(0, idx).trim();
            buf = buf.slice(idx + 1);
            if (!line.startsWith("data:")) continue;
            try {
              const ev = JSON.parse(line.slice(5));
              if (ev.type === "content_block_delta" && ev.delta?.type === "text_delta") {
                c.enqueue(encoder.encode(ev.delta.text));
              }
            } catch {
              /* ligne incomplète ou ping */
            }
          }
        }
      } finally {
        c.close();
      }
    },
  });

  return new Response(stream, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
}
