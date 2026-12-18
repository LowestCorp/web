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
  const origin = new URL(process.env.LOWEST_API_URL || "http://127.0.0.1:25578")
  if (origin.protocol !== "https:" && !["localhost", "127.0.0.1", "[::1]"].includes(origin.hostname)) throw new Error("HTTPS required")
  const API = origin.origin
  const key = (process.env.ADMIN_API_KEY || "").trim()
  if (!key) throw new Error("ADMIN_API_KEY no configurada en la web")

  const suffix = path.startsWith("/") ? path : `/${path}`
  const res = await fetch(`${API}/lowest${suffix}`, {
    ...init,
    redirect: "error",
    cache: "no-store",
    signal: init.signal ?? AbortSignal.timeout(8000),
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

export async function validateAdminKey(candidate: string) {
  const password = process.env.ADMIN_PASSWORD || ""
  const hash = (s: string) => createHash("sha256").update(s).digest()
  if (password.length < 16 || password === process.env.ADMIN_API_KEY || !timingSafeEqual(hash(password), hash(candidate))) return { valid: false }
  return botFetch<{ valid: boolean }>("/validate-key", { method: "POST" })
}
