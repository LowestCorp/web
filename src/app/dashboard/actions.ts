"use server"

import { z } from "zod"
import { revalidatePath } from "next/cache"
import { botFetch, BotResponseError } from "@/lib/admin/bot"
import { getFreshSession } from "@/lib/dashboard/session"
import type { Modules, Settings, SystemMessages } from "@/components/dashboard/settings-panel"

const id = z.string().regex(/^\d{17,20}$/)
// El bot valida cada módulo con los canales y roles reales del servidor.
const MODULES = ["welcome", "goodbye", "boost", "autorole", "logs", "levels", "starboard", "antiraid"] as const
const patch = z.union([
  z.object({ language: z.string().regex(/^[a-z]{2}$/) }).strict(),
  z.object({ prefix: z.string().min(1).max(3).regex(/^[^\s\p{C}]+$/u) }).strict(),
  z.record(z.enum(MODULES), z.record(z.string(), z.unknown()))
    .refine(v => Object.keys(v).length === 1 && JSON.stringify(v).length < 16_000),
])

export type SystemMessageChange =
  | { set: { channelId: string; message: string; selfDestruct: number; pingable: boolean; replaces?: string } }
  | { remove: string }
export type SystemMessageResult = { data?: { messages: SystemMessages; modules: Modules }; error?: string }

const messageKind = z.enum(["welcome", "goodbye", "boost"])
const messageChange = z.union([
  z.object({ set: z.object({
    channelId: id, message: z.string().min(1).max(6000), selfDestruct: z.number().int().min(0).max(60), pingable: z.boolean(), replaces: id.optional(),
  }).strict() }).strict(),
  z.object({ remove: id }).strict(),
])

/** Lee o cambia los mensajes de sistema y devuelve cómo quedaron en el bot. */
async function systemMessages(guildId: string, init?: { method: string; body: string }): Promise<SystemMessageResult> {
  if (!id.safeParse(guildId).success) return { error: "Check your settings and try again." }
  const session = await getFreshSession()
  if (!session?.guilds.some(g => g.id === guildId)) return { error: "Access expired. Sign in again to continue." }
  try {
    const body = await botFetch<Settings>(`/dashboard/${guildId}`, { ...init, headers: { "X-Discord-User-Id": session.user.id } })
    if (init) revalidatePath(`/dashboard/${guildId}`)
    if (!body.systemMessages || !body.modules) return {}
    return { data: { messages: { lists: body.systemMessages, mentionEveryone: Boolean(body.mentionEveryone) }, modules: body.modules } }
  } catch (error) {
    if (error instanceof BotResponseError && error.status === 400) return { error: error.message }
    return { error: "Couldn’t save changes. Check your permissions and the bot connection." }
  }
}

export async function loadSystemMessages(guildId: string) {
  return systemMessages(guildId)
}

export async function saveSystemMessage(guildId: string, kind: string, change: unknown): Promise<SystemMessageResult> {
  const key = messageKind.safeParse(kind)
  const parsed = messageChange.safeParse(change)
  if (!key.success || !parsed.success) return { error: "Check your settings and try again." }
  return systemMessages(guildId, { method: "PATCH", body: JSON.stringify({ [key.data]: parsed.data }) })
}

export async function saveSettings(guildId: string, changes: unknown) {
  const parsed = patch.safeParse(changes)
  if (!id.safeParse(guildId).success || !parsed.success) return "Check your settings and try again."
  const session = await getFreshSession()
  if (!session?.guilds.some(g => g.id === guildId)) return "Access expired. Sign in again to continue."
  try {
    await botFetch(`/dashboard/${guildId}`, {
      method: "PATCH", headers: { "X-Discord-User-Id": session.user.id }, body: JSON.stringify(parsed.data),
    })
    revalidatePath(`/dashboard/${guildId}`)
    return null
  } catch (error) {
    // The bot explains what it rejected (e.g. "Invalid logs settings").
    if (error instanceof BotResponseError && error.status === 400) return error.message
    return "Couldn’t save changes. Check your permissions and the bot connection."
  }
}
