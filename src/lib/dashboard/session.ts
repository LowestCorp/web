import "server-only"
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

export async function getSession(): Promise<Session | null> {
  const token = readCookie(SESSION, (await cookies()).get(SESSION)?.value)
  if (!token) return null

  try {
    const user = userSchema.parse(await discord(token, ""))
    const guilds: Session["guilds"] = []
    const manage = BigInt(0x08 | 0x20) // ADMINISTRATOR or MANAGE_GUILD
    let after = "0"
    while (true) {
      const page = pageSchema.parse(await discord(token, `/guilds?limit=200&after=${after}`))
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
