"use server"

import { z } from "zod"
import { botFetch, BotResponseError } from "@/lib/admin/bot"
import { getFreshSession, getSession } from "@/lib/dashboard/session"

const id = z.string().regex(/^\d{17,20}$/)
const SECTIONS = ["music", "moderation", "setup", "community", "levels", "economy", "security", "network", "profile", "giveaways", "voice", "autoresponder", "logs", "webhooks", "chatfilters", "social", "automation", "roles", "boards", "suggestions", "confessions", "leveling", "joindm", "verification"] as const
const section = z.enum(SECTIONS)
const action = z.string().regex(/^[a-zA-Z]{2,32}$/)
const payload = z.record(z.string(), z.unknown()).refine(v => Buffer.byteLength(JSON.stringify(v)) <= 48 * 1024)

export type Result<T> = { ok: true; data: T } | { ok: false; error: string }

/** Every call checks the session; the bot re-validates permissions and fields. */
async function call<T>(guildId: string, name: string, method: "GET" | "PATCH" | "POST", path: string, body?: unknown): Promise<Result<T>> {
  if (!id.safeParse(guildId).success || !section.safeParse(name).success) return { ok: false, error: "Invalid request." }
  const session = (method === "GET" ? await getSession() : await getFreshSession())
  if (!session?.guilds.some(g => g.id === guildId)) return { ok: false, error: "Access expired. Sign in again to continue." }
  try {
    const data = await botFetch<T>(`/dashboard/${guildId}/ext/${name}${path}`, {
      method, headers: { "X-Discord-User-Id": session.user.id }, ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    })
    return { ok: true, data }
  } catch (error) {
    if (error instanceof BotResponseError && error.status >= 400 && error.status < 500) {
      return { ok: false, error: error.status === 403 && /permission|Forbidden/i.test(error.message) ? "You need Manage Server or Administrator permission." : error.message }
    }
    return { ok: false, error: "The bot couldn't be reached. Please try again in a moment." }
  }
}

export async function loadSection<T>(guildId: string, name: string): Promise<Result<T>> {
  return call<T>(guildId, name, "GET", "")
}

export async function patchSection<T>(guildId: string, name: string, changes: unknown): Promise<Result<T>> {
  const parsed = payload.safeParse(changes)
  if (!parsed.success) return { ok: false, error: "Check your settings and try again." }
  return call<T>(guildId, name, "PATCH", "", parsed.data)
}

export async function runSectionAction<T>(guildId: string, name: string, act: string, body: unknown): Promise<Result<T>> {
  const parsed = payload.safeParse(body ?? {})
  if (!action.safeParse(act).success || !parsed.success) return { ok: false, error: "Check your input and try again." }
  return call<T>(guildId, name, "POST", `/${act}`, parsed.data)
}
