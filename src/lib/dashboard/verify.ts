import "server-only"
import { createHmac } from "node:crypto"
import { z } from "zod"
import { botFetch, BotResponseError } from "@/lib/admin/bot"

export const DEVICE = "lowest_verify_device"
export const isGuildId = (id: string) => /^\d{17,20}$/.test(id)

export type VerifyInfo = {
  name: string
  icon: string | null
  enabled: boolean
  method: string | null
  linked: string[]
  alts: boolean
  retentionDays: number
}

// Public page: repeat visits must not reach the bot every time.
const infos = new Map<string, { at: number; value: Promise<VerifyInfo | null> }>()

export async function verifyInfo(guildId: string): Promise<VerifyInfo | null> {
  if (!isGuildId(guildId)) return null
  const hit = infos.get(guildId)
  if (hit && Date.now() - hit.at < 30_000) return hit.value
  const value = botFetch<VerifyInfo>(`/dashboard/verify/${guildId}`).catch(error => {
    // Unknown servers stay cached; an unreachable bot is asked again.
    if (!(error instanceof BotResponseError && error.status === 404)) infos.delete(guildId)
    return null
  })
  if (infos.size >= 500) infos.delete(infos.keys().next().value!)
  infos.set(guildId, { at: Date.now(), value })
  return value
}

/** One-way and different in every server. The address itself is never stored or sent. */
function fingerprint(guildId: string, kind: "device" | "network", value: string) {
  const secret = process.env.DASHBOARD_SESSION_SECRET
  if (!secret || Buffer.byteLength(secret) < 32) throw new Error("Invalid dashboard secret")
  return createHmac("sha256", secret).update(`verify:${kind}:${guildId}:${value}`).digest("hex")
}

/** IPv6 devices rotate the last half of their address, so only the /64 counts. */
function network(address: string | null) {
  const ip = address?.split(",")[0].trim().toLowerCase()
  if (!ip) return null
  if (!ip.includes(":") || ip.includes(".")) return ip
  const [head, tail = ""] = ip.split("::")
  const left = head ? head.split(":") : []
  const right = tail ? tail.split(":") : []
  const groups = [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill("0"), ...right]
  return groups.slice(0, 4).map(g => parseInt(g, 16).toString(16)).join(":")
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

/** Uses the token once: who they are, their linked accounts when asked for, then the bot decides. */
export async function submitVerification(token: string, guildId: string, device: string | undefined, address: string | null) {
  const info = await verifyInfo(guildId)
  if (!info?.enabled) return "off"
  const { id } = z.object({ id: z.string().regex(/^\d+$/) }).parse(await discord(token, ""))
  const connections = info.method === "linked"
    ? z.object({ type: z.string(), verified: z.boolean() }).array().parse(await discord(token, "/connections"))
      .filter(c => c.verified && info.linked.includes(c.type))
    : []
  const net = info.alts ? network(address) : null
  const { result } = await botFetch<{ result: string }>(`/dashboard/verify/${guildId}`, {
    method: "POST",
    headers: { "X-Discord-User-Id": id },
    body: JSON.stringify({
      connections,
      device: info.alts && device ? fingerprint(guildId, "device", device) : null,
      network: net ? fingerprint(guildId, "network", net) : null,
    }),
  })
  return result
}
