import "server-only"
import { NextRequest, NextResponse } from "next/server"

export function client() {
  const client_id = process.env.DISCORD_CLIENT_ID
  const client_secret = process.env.DISCORD_CLIENT_SECRET
  if (!client_id || !client_secret) throw new Error("Missing Discord configuration")
  return { client_id, client_secret }
}

export function callbackUrl(request: NextRequest) {
  return new URL("/auth/discord/callback", request.nextUrl.origin).href
}

export function redirect(url: URL) {
  return NextResponse.redirect(url, {
    status: 303,
    headers: { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" },
  })
}

export const NEXT = "lowest_next"

export const returnPath = (name?: string | null) =>
  /^verify:\d{17,20}$/.test(name || "") ? `/verify/${name!.slice(7)}` : name === "transcripts" ? "/transcripts" : name === "linked" ? "/linked" : "/dashboard"

export function servers(request: NextRequest, error?: "config" | "state" | "denied" | "discord" | "origin", next?: string | null) {
  const url = new URL(returnPath(next), request.nextUrl.origin)
  if (error) url.searchParams.set("error", error)
  return redirect(url)
}

export async function tokenRequest(action: "exchange" | "revoke", fields: Record<string, string>) {
  const suffix = action === "revoke" ? "/revoke" : ""
  const response = await fetch(`https://discord.com/api/oauth2/token${suffix}`, {
    method: "POST",
    body: new URLSearchParams({ ...client(), ...fields }),
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(action === "revoke" ? 3000 : 8000),
  })
  if (!response.ok) throw new Error("Discord OAuth failed")
  return response
}
