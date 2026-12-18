import "server-only"
import { createHash, timingSafeEqual } from "node:crypto"

/**
 * Llamadas servidor→bot. Añade la API key del bot solo aquí; el cliente
 * jamás recibe Authorization ni la key.
 */
export async function botFetch<T = unknown>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const origin = privateOrigin()
  const API = origin.origin
  const key = (process.env.ADMIN_API_KEY || "").trim()
  if (!key) throw new Error("ADMIN_API_KEY no configurada en la web")

  const suffix = path.startsWith("/") ? path : `/${path}`
  const res = await fetch(`${API}/lowest${suffix}`, {
    ...init,
    redirect: "error",
    cache: "no-store",
    signal: init.signal ?? AbortSignal.timeout(path.startsWith("/dashboard/") ? 17000 : 8000),
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
      ...(init.headers || {}),
    },
  })

  if (!res.ok) {
    const body = await res.json().catch(() => null)
    throw new Error(body?.error || `Error ${res.status}`)
  }
  return (await res.json()) as T
}

function privateOrigin() {
  const origin = new URL(process.env.LOWEST_PRIVATE_API_URL || process.env.LOWEST_API_URL ||
    (process.env.NODE_ENV === "production" ? "" : "http://127.0.0.1:25578"))
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(origin.hostname)
  if ((origin.protocol !== "https:" && !(local && origin.protocol === "http:")) ||
      ["api.lowest.pro", "lowest.pro"].includes(origin.hostname) || origin.username || origin.password)
    throw new Error("HTTPS bot origin required")
  return origin
}

export function adminSetupIssue() {
  const key = process.env.ADMIN_API_KEY?.trim()
  const password = process.env.ADMIN_PASSWORD || ""
  const secret = process.env.ADMIN_SESSION_SECRET || ""
  if (!key || password.length < 16 || password.length > 512 || secret.length < 32 ||
      secret.startsWith("cambia-") || new Set([key, password.trim(), secret.trim()]).size !== 3)
    return "Admin setup incomplete. Configure three separate secrets in the hosting settings."
  try {
    privateOrigin()
  } catch {
    return "Admin setup incomplete. Configure a direct HTTPS connection to the bot."
  }
  return null
}

export async function validateAdminKey(candidate: string) {
  const password = process.env.ADMIN_PASSWORD || ""
  const hash = (s: string) => createHash("sha256").update(s).digest()
  if (password.length < 16 || password === process.env.ADMIN_API_KEY || !timingSafeEqual(hash(password), hash(candidate))) return { valid: false }
  const result = await botFetch<{ valid: boolean }>("/validate-key", { method: "POST" })
  if (!result.valid) throw new Error("Bot rejected server credentials")
  return result
}
