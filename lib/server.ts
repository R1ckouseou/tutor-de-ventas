// Utilitaires côté serveur uniquement.

export const isMock = () => process.env.MOCK === "1";

type Guest = { name: string; code: string; until?: string };

// GUEST_CODES = "Sofia:code123:2026-12-31, Marc:autrecode"  (nom:code[:date de fin incluse])
function guests(): Guest[] {
  return (process.env.GUEST_CODES ?? "")
    .split(",")
    .map((e) => e.trim())
    .filter(Boolean)
    .map((e) => {
      const [name, code, until] = e.split(":").map((x) => x.trim());
      return { name, code, until };
    })
    .filter((g) => g.name && g.code);
}

// Qui utilise l'appli : "Eric" avec APP_PASSWORD, ou le prénom de l'invité.
export function identify(req: Request): { name: string } | { error: string } {
  const key = req.headers.get("x-app-key") ?? "";
  const pwd = process.env.APP_PASSWORD;
  if (!pwd) return { name: "Eric" }; // pas de code configuré : accès libre (à éviter en production)
  if (key === pwd) return { name: "Eric" };
  const g = guests().find((x) => x.code === key);
  if (!g) return { error: "Code d'accès invalide" };
  if (g.until && new Date().toISOString().slice(0, 10) > g.until) return { error: "Ce code invité a expiré" };
  return { name: g.name };
}

export function checkAuth(req: Request): Response | null {
  const who = identify(req);
  return "error" in who ? Response.json({ error: who.error }, { status: 401 }) : null;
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

export async function anthropic(body: Record<string, unknown>, req?: Request): Promise<Response> {
  // Les consignes parlent d'« Eric » : pour un invité, on met son prénom.
  if (req && typeof body.system === "string") {
    const who = identify(req);
    if ("name" in who && who.name !== "Eric") body = { ...body, system: body.system.replaceAll("Eric", who.name) };
  }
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
