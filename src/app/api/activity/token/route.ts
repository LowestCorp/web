import { NextResponse } from "next/server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

/** Intercambia el `code` de la Actividad por un access_token de Discord. */
export async function POST(req: Request) {
  const clientId = process.env.DISCORD_CLIENT_ID || process.env.NEXT_PUBLIC_DISCORD_CLIENT_ID
  const clientSecret = process.env.DISCORD_CLIENT_SECRET
  if (!clientId || !clientSecret) {
    return NextResponse.json(
      { error: "not_configured", message: "Falta DISCORD_CLIENT_ID o DISCORD_CLIENT_SECRET en el servidor." },
      { status: 501 },
    )
  }
  let code = ""
  try {
    const body = await req.json()
    code = typeof body?.code === "string" ? body.code : ""
  } catch {}
  if (!code || code.length > 512) return NextResponse.json({ error: "invalid_code" }, { status: 400 })

  const res = await fetch("https://discord.com/api/oauth2/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: clientId, client_secret: clientSecret, grant_type: "authorization_code", code }),
    cache: "no-store",
  })
  const data = await res.json().catch(() => null)
  if (!res.ok || !data?.access_token) {
    return NextResponse.json({ error: "exchange_failed" }, { status: 502, headers: { "Cache-Control": "no-store" } })
  }
  return NextResponse.json({ access_token: data.access_token }, { headers: { "Cache-Control": "no-store" } })
}
