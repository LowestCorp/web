import { NextResponse } from "next/server"
import { getSession } from "@/lib/dashboard/session"
import { installedServers } from "@/lib/dashboard/installed"

/** IDs de tus servidores donde está lowest (lo usa el selector de servidor del dashboard). */
export async function GET() {
  const headers = { "Cache-Control": "private, no-store" }
  const session = await getSession()
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403, headers })
  try {
    return NextResponse.json({ ids: await installedServers(session.guilds.map(g => g.id)) }, { headers })
  } catch {
    return NextResponse.json({ error: "Unavailable" }, { status: 503, headers })
  }
}
