import { randomBytes } from "node:crypto"
import type { NextRequest } from "next/server"
import { STATE, writeCookie } from "@/lib/dashboard/cookies"
import { callbackUrl, client, NEXT, redirect, servers } from "@/lib/dashboard/oauth"

// Linked Roles Verification URL of the Discord application.
export function GET(request: NextRequest) {
  try {
    const state = randomBytes(32).toString("base64url")
    const url = new URL("https://discord.com/oauth2/authorize")
    url.search = new URLSearchParams({
      client_id: client().client_id,
      response_type: "code",
      redirect_uri: callbackUrl(request),
      scope: "identify role_connections.write",
      state,
    }).toString()
    const response = redirect(url)
    writeCookie(response, STATE, state, 600)
    response.cookies.set(NEXT, "linked", { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 600 })
    return response
  } catch {
    return servers(request, "config", "linked")
  }
}
