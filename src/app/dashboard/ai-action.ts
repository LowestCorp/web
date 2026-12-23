"use server"

import { z } from "zod"
import { botFetch, BotResponseError } from "@/lib/admin/bot"
import { getFreshSession } from "@/lib/dashboard/session"

const id = z.string().regex(/^\d{17,20}$/)
const text = z.string().trim().min(1).max(500)

/** Pregunta libre del Assistant: la responde el bot (la clave de IA nunca llega a la web). Solo texto. */
export async function askAssistant(guildId: string, question: string): Promise<{ answer?: string; issue?: string }> {
  const unavailable = { issue: "AI is not available right now." }
  if (!id.safeParse(guildId).success || !text.safeParse(question).success) return unavailable
  const session = await getFreshSession()
  if (!session?.guilds.some(g => g.id === guildId)) return unavailable
  try {
    const { answer } = await botFetch<{ answer: string }>(`/dashboard/${guildId}/ai`, {
      method: "POST", headers: { "X-Discord-User-Id": session.user.id }, body: JSON.stringify({ question }),
    })
    return typeof answer === "string" && answer ? { answer } : unavailable
  } catch (error) {
    return error instanceof BotResponseError && error.status === 429
      ? { issue: "You have reached the AI limit. Try again later." } : unavailable
  }
}
