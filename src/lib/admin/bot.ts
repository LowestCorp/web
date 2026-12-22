import "server-only"
import { createHash, timingSafeEqual } from "node:crypto"
import { Agent, request } from "node:https"
import { gunzipSync } from "node:zlib"

export class BotResponseError extends Error {
  constructor(public status: number, message: string) { super(message) }
}

// Una sola conexión TLS reutilizable (keep-alive) evita repetir el handshake con el bot en cada petición.
let pinned: { cert: string; agent: Agent } | undefined
function agentFor(cert: string) {
  if (pinned?.cert !== cert) pinned = { cert, agent: new Agent({
    keepAlive: true, maxSockets: 32, minVersion: "TLSv1.2",
    ca: Buffer.from(cert, "base64"), servername: "lowest.internal", rejectUnauthorized: true,
  }) }
  return pinned.agent
}

// Trust this installation's certificate only. Keep Next's public fetch and global TLS settings unchanged.
function privateRequest(url: URL, init: RequestInit, cert: string): Promise<Response> {
  return new Promise((resolve, reject) => {
    const req = request(url, {
      method: init.method, headers: { "Accept-Encoding": "gzip", ...Object.fromEntries(new Headers(init.headers)) },
      signal: init.signal ?? undefined, agent: agentFor(cert), minVersion: "TLSv1.2",
      ca: Buffer.from(cert, "base64"), servername: "lowest.internal", rejectUnauthorized: true,
    }, res => {
      const chunks: Buffer[] = []
      let size = 0
      res.on("error", reject)
      res.on("data", (chunk: Buffer) => {
        size += chunk.length
        if (size > 12 * 1024 * 1024) res.destroy(new Error("Response too large"))
        else chunks.push(chunk)
      })
      res.on("end", () => {
        const status = res.statusCode ?? 502
        try {
          let body: Buffer = Buffer.concat(chunks)
          if (res.headers["content-encoding"] === "gzip") body = gunzipSync(body)
          resolve(new Response(status === 204 || status === 205 || status === 304 ? null : body.toString("utf8"), { status }))
        } catch (error) { reject(error) }
      })
    })
    req.on("error", reject)
    req.end(init.body ?? undefined)
  })
}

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
  if (!key) throw new Error("ADMIN_API_KEY is not configured on the website")

  const suffix = path.startsWith("/") ? path : `/${path}`
  const url = new URL(`/lowest${suffix}`, API)
  const options: RequestInit = {
    ...init,
    redirect: "error",
    cache: "no-store",
    signal: init.signal ?? AbortSignal.timeout(path.startsWith("/dashboard/") ? (init.method && init.method !== "GET" ? 17000 : 10000) : 8000),
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
      ...(init.headers || {}),
    },
  }
  const send = () => transport(url, options)
  // Lecturas: un único reintento si la conexión se cae (no al agotar el tiempo ni si el bot responde con error).
  const method = (init.method || "GET").toUpperCase()
  const res = await send().catch(error => {
    if (method !== "GET" || options.signal?.aborted || (error as { name?: string })?.name === "TimeoutError") throw error
    return send()
  })

  if (!res.ok) {
    const body = await res.json().catch(() => null)
    throw new BotResponseError(res.status, body?.error || `Error ${res.status}`)
  }
  return (await res.json()) as T
}

function transport(url: URL, init: RequestInit) {
  const cert = process.env.LOWEST_TLS_CERT?.trim()
  return cert && url.protocol === "https:" ? privateRequest(url, init, cert) : fetch(url, init)
}

/** Misma conexión privada que el dashboard, sin la API key: las cabeceras las pone quien llama. */
export async function botUserRequest(path: string, init: RequestInit) {
  return transport(new URL(`/lowest${path}`, privateOrigin().origin), { ...init, redirect: "error", cache: "no-store" })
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
