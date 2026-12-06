import { checkAuth, isMock } from "@/lib/server";

export const maxDuration = 60;

// Une amorce pleine d'hésitations et de petites fautes pousse Whisper à transcrire mot à mot.
const VERBATIM_PROMPT =
  "Eh… pues… o sea, yo creo que es… que sea importante, eh, que usted tiene… tenga más clientes. Bueno, este, ¿cómo se dice?";

export async function POST(req: Request) {
  const denied = checkAuth(req);
  if (denied) return denied;

  const form = await req.formData();
  const file = form.get("audio");
  if (!(file instanceof Blob) || file.size < 1000) {
    return Response.json({ text: "" });
  }

  if (isMock()) {
    return Response.json({ text: "Buenos días, encantado. Vengo de parte del Petit Futé, la guía de viaje francesa." });
  }

  const name = (file as File).name || "audio.webm";
  const out = new FormData();
  out.append("file", file, name);
  out.append("model", process.env.GROQ_STT_MODEL || "whisper-large-v3-turbo");
  out.append("language", "es");
  out.append("temperature", "0");
  out.append("response_format", "json");
  out.append("prompt", VERBATIM_PROMPT);

  const r = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
    method: "POST",
    headers: { authorization: `Bearer ${process.env.GROQ_API_KEY ?? ""}` },
    body: out,
  });

  if (!r.ok) {
    const err = await r.text();
    return Response.json({ error: `Groq ${r.status}: ${err.slice(0, 300)}` }, { status: 502 });
  }
  const data = (await r.json()) as { text?: string };
  return Response.json({ text: (data.text ?? "").trim() });
}
