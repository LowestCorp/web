import "server-only"
import { createHash } from "node:crypto"
import { cache } from "react"
import { cookies } from "next/headers"
import { z } from "zod"
import { readCookie, SESSION } from "./cookies"

const id = z.string().regex(/^\d+$/)
const userSchema = z.object({ id, username: z.string(), global_name: z.string().nullish(), avatar: z.string().nullable() })
const guildSchema = z.object({ id, name: z.string(), icon: z.string().nullable() })
const pageSchema = guildSchema.extend({
  owner: z.boolean(),
  permissions: z.string().regex(/^\d+$/),
}).array()

type Session = {
  user: z.infer<typeof userSchema>
  guilds: (z.infer<typeof guildSchema> & { role: "Owner" | "Manager" })[]
}

async function discord(token: string, path: string): Promise<unknown> {
  const response = await fetch(`https://discord.com/api/v10/users/@me${path}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(8000),
  })
  if (!response.ok) throw new Error("Discord request failed")
  return response.json()
}

async function load(token: string): Promise<Session | null> {
  try {
    // Usuario y primera página de servidores en paralelo.
    const [rawUser, firstPage] = await Promise.all([discord(token, ""), discord(token, "/guilds?limit=200&after=0")])
    const user = userSchema.parse(rawUser)
    const guilds: Session["guilds"] = []
    const manage = BigInt(0x08 | 0x20) // ADMINISTRATOR or MANAGE_GUILD
    let after = "0"
    let raw: unknown = firstPage
    while (true) {
      const page = pageSchema.parse(raw ?? await discord(token, `/guilds?limit=200&after=${after}`))
      raw = null
      for (const { owner, permissions, ...guild } of page) {
        if (owner || (BigInt(permissions) & manage) !== BigInt(0)) guilds.push({ ...guild, role: owner ? "Owner" : "Manager" })
      }
      if (page.length < 200) break
      const next = page[page.length - 1].id
      if (BigInt(next) <= BigInt(after)) return null
      after = next
    }
    return { user, guilds }
  } catch {
    // Never authorize using stale or partial results.
    return null
  }
}

// Cache corta en memoria (por token) con deduplicación de peticiones simultáneas: evita 2+ llamadas a Discord en cada navegación.
const TTL = 20_000
const memo = new Map<string, { at: number; value: Promise<Session | null> }>()

async function cached(token: string, fresh: boolean) {
  const key = createHash("sha256").update(token).digest("base64url")
  const hit = memo.get(key)
  if (!fresh && hit && Date.now() - hit.at < TTL) return hit.value
  const value = load(token)
  memo.set(key, { at: Date.now(), value })
  if (memo.size > 500) for (const [k, v] of memo) if (Date.now() - v.at >= TTL) memo.delete(k)
  value.then(s => { if (!s) memo.delete(key) }, () => memo.delete(key))
  return value
}

const readToken = async () => readCookie(SESSION, (await cookies()).get(SESSION)?.value)

/** Lectura de páginas: una sola resolución por petición (React cache) y máx. 20 s de antigüedad. */
export const getSession = cache(async (): Promise<Session | null> => {
  const token = await readToken()
  return token ? cached(token, false) : null
})

/** Para acciones que escriben: siempre consulta Discord de nuevo. */
export async function getFreshSession(): Promise<Session | null> {
  const token = await readToken()
  return token ? cached(token, true) : null
}
