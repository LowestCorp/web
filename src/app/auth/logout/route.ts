import type { NextRequest } from "next/server"
import { clearCookie, readCookie, SESSION, STATE } from "@/lib/dashboard/cookies"
import { servers, tokenRequest } from "@/lib/dashboard/oauth"

export async function POST(request: NextRequest) {
  if (request.headers.get("origin") !== request.nextUrl.origin) return servers(request, "origin")

  const response = servers(request)
  clearCookie(response, SESSION)
  clearCookie(response, STATE)
  const token = readCookie(SESSION, request.cookies.get(SESSION)?.value)
  if (token) {
    // Local logout must succeed even when Discord is unavailable.
    await tokenRequest("revoke", { token, token_type_hint: "access_token" }).catch(() => null)
  }
  return response
}
