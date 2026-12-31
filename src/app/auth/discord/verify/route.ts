import { randomBytes } from "node:crypto"
import type { NextRequest } from "next/server"
import { STATE, writeCookie } from "@/lib/dashboard/cookies"
import { callbackUrl, client, NEXT, redirect, servers } from "@/lib/dashboard/oauth"
import { DEVICE, verifyInfo } from "@/lib/dashboard/verify"

// Sign-in for member verification; it never creates a dashboard session.
export async function GET(request: NextRequest) {
  const guild = request.nextUrl.searchParams.get("guild") || ""
  const info = await verifyInfo(guild)
  if (!info?.enabled) return redirect(new URL(`/verify/${encodeURIComponent(guild || "0")}`, request.nextUrl.origin))
  const next = `verify:${guild}`
  try {
    const state = randomBytes(32).toString("base64url")
    const url = new URL("https://discord.com/oauth2/authorize")
    url.search = new URLSearchParams({
      client_id: client().client_id,
      response_type: "code",
      redirect_uri: callbackUrl(request),
      scope: info.method === "linked" ? "identify connections" : "identify",
      state,
    }).toString()
    const response = redirect(url)
    writeCookie(response, STATE, state, 600)
    const options = { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/" } as const
    response.cookies.set(NEXT, next, { ...options, maxAge: 600 })
    if (info.alts) response.cookies.set(DEVICE, request.cookies.get(DEVICE)?.value || randomBytes(24).toString("base64url"), { ...options, maxAge: info.retentionDays * 86_400 })
    return response
  } catch {
    return servers(request, "config", next)
  }
}
