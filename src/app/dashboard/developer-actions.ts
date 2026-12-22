"use server"

import { z } from "zod"
import { botFetch, BotResponseError } from "@/lib/admin/bot"
import { getFreshSession, getSession } from "@/lib/dashboard/session"

const id = z.string().regex(/^\d{17,20}$/)
const slug = z.string().regex(/^[\w-]{1,64}$/)

export type DevKey = { id: string; name: string; prefix: string; scopes: string[]; createdAt: string; lastUsedAt: string | null }
export type DevHook = { id: string; url: string; events: string[]; enabled: boolean; createdAt: string; lastStatus: number | string | null; lastDeliveryAt: string | null }
export type DevState = {
  keys: DevKey[]
  webhooks: DevHook[]
  limits: { keys: number; webhooks: number; deliveriesPerDay: number; requestsPerMinute: number }
  usage: { deliveriesToday: number }
  scopes: { id: string; description: string }[]
  events: { id: string; description: string }[]
}
export type Result<T> = { ok: true; data: T } | { ok: false; error: string }

/** Todas las acciones comprueban la sesión; el bot vuelve a validar los permisos del usuario. */
async function call<T>(guildId: string, path: string, method: "GET" | "POST" | "DELETE", body?: unknown): Promise<Result<T>> {
  if (!id.safeParse(guildId).success) return { ok: false, error: "Invalid server." }
  const session = (method === "GET" ? await getSession() : await getFreshSession())
  if (!session?.guilds.some(g => g.id === guildId)) return { ok: false, error: "Access expired. Sign in again to continue." }
  try {
    const data = await botFetch<T>(`/dashboard/${guildId}/developer${path}`, {
      method, headers: { "X-Discord-User-Id": session.user.id }, ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    })
    return { ok: true, data }
  } catch (error) {
    if (error instanceof BotResponseError && error.status >= 400 && error.status < 500) {
      const friendly = error.status === 403 ? "You need Manage Server or Administrator permission." : error.message
      return { ok: false, error: friendly }
    }
    return { ok: false, error: "The bot couldn't be reached. Please try again in a moment." }
  }
}

export async function loadDeveloper(guildId: string) {
  return call<DevState>(guildId, "", "GET")
}

export async function createKey(guildId: string, name: string, scopes: string[]) {
  const parsed = z.object({ name: z.string().trim().min(1).max(40), scopes: z.array(slug).min(1).max(10) }).safeParse({ name, scopes })
  if (!parsed.success) return { ok: false, error: "Give the key a name and pick at least one scope." } as const
  return call<{ key: string; item: DevKey }>(guildId, "/keys", "POST", parsed.data)
}

export async function revokeKey(guildId: string, keyId: string) {
  if (!slug.safeParse(keyId).success) return { ok: false, error: "Invalid key." } as const
  return call<{ ok: true }>(guildId, `/keys/${keyId}`, "DELETE")
}

export async function addWebhook(guildId: string, url: string, events: string[]) {
  const parsed = z.object({ url: z.string().trim().url().max(300), events: z.array(slug.or(z.string().regex(/^[\w.]{1,40}$/))).min(1).max(10) }).safeParse({ url, events })
  if (!parsed.success) return { ok: false, error: "Enter a valid https URL and pick at least one event." } as const
  return call<{ secret: string; item: DevHook }>(guildId, "/webhooks", "POST", parsed.data)
}

export async function removeWebhook(guildId: string, hookId: string) {
  if (!slug.safeParse(hookId).success) return { ok: false, error: "Invalid webhook." } as const
  return call<{ ok: true }>(guildId, `/webhooks/${hookId}`, "DELETE")
}

export async function testWebhook(guildId: string, hookId: string) {
  if (!slug.safeParse(hookId).success) return { ok: false, error: "Invalid webhook." } as const
  return call<{ ok: boolean; status: number | string }>(guildId, `/webhooks/${hookId}/test`, "POST")
}
