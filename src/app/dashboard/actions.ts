"use server"

import { z } from "zod"
import { revalidatePath } from "next/cache"
import { botFetch, BotResponseError } from "@/lib/admin/bot"
import { getFreshSession } from "@/lib/dashboard/session"

const id = z.string().regex(/^\d{17,20}$/)
// El bot valida cada módulo con los canales y roles reales del servidor.
const MODULES = ["welcome", "goodbye", "boost", "autorole", "logs", "levels", "starboard", "antiraid"] as const
const patch = z.union([
  z.object({ language: z.string().regex(/^[a-z]{2}$/) }).strict(),
  z.object({ prefix: z.string().min(1).max(3).regex(/^[^\s\p{C}]+$/u) }).strict(),
  z.record(z.enum(MODULES), z.record(z.string(), z.unknown()))
    .refine(v => Object.keys(v).length === 1 && JSON.stringify(v).length < 16_000),
])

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
