import { NextResponse } from "next/server"
import { getSession } from "@/lib/dashboard/session"
import { botFetch, BotResponseError } from "@/lib/admin/bot"

const RANGES = ["day", "week", "month", "year"]

/** Estadísticas del overview: el bot vuelve a comprobar los permisos del usuario. */
export async function GET(request: Request, { params }: { params: Promise<{ guildId: string }> }) {
  const { guildId } = await params
  const range = new URL(request.url).searchParams.get("range") ?? "week"
  const headers = { "Cache-Control": "private, no-store" }
  if (!/^\d{17,20}$/.test(guildId) || !RANGES.includes(range)) return NextResponse.json({ error: "Bad request" }, { status: 400, headers })
  const session = await getSession()
  if (!session?.guilds.some(g => g.id === guildId)) return NextResponse.json({ error: "Forbidden" }, { status: 403, headers })
  try {
    const data = await botFetch(`/dashboard/${guildId}/activity?range=${range}`, {
      headers: { "X-Discord-User-Id": session.user.id },
    })
    return NextResponse.json(data, { headers })
  } catch (error) {
    const status = error instanceof BotResponseError ? error.status : 503
    return NextResponse.json({ error: "Unavailable" }, { status, headers })
  }
}
