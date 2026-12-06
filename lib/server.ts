// Utilitaires côté serveur uniquement.

export const isMock = () => process.env.MOCK === "1";

export function checkAuth(req: Request): Response | null {
  const pwd = process.env.APP_PASSWORD;
  if (!pwd) return null; // pas de code configuré : accès libre (à éviter en production)
  if (req.headers.get("x-app-key") === pwd) return null;
  return Response.json({ error: "Code d'accès invalide" }, { status: 401 });
}

export type Msg = { role: "user" | "assistant"; content: string };

export function cleanMessages(messages: unknown, requireUserFirst = true): Msg[] {
  if (!Array.isArray(messages)) return [];
  const out: Msg[] = [];
  for (const m of messages) {
    if (!m || (m.role !== "user" && m.role !== "assistant") || typeof m.content !== "string") continue;
    const content = m.content.slice(0, 4000);
    if (!content.trim()) continue;
    // L'API exige l'alternance user/assistant : on fusionne les messages consécutifs du même rôle.
    const last = out[out.length - 1];
    if (last && last.role === m.role) last.content += "\n" + content;
    else out.push({ role: m.role, content });
  }
  // Doit commencer par un message user.
  if (requireUserFirst) while (out.length && out[0].role !== "user") out.shift();
  return requireUserFirst ? out.slice(-60) : out.slice(-120);
}

export async function anthropic(body: Record<string, unknown>): Promise<Response> {
  return fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY ?? "",
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({ model: process.env.ANTHROPIC_MODEL || "claude-haiku-5-5", ...body }),
  });
}
