import type { NextRequest } from "next/server"
import { clearCookie, readCookie, SESSION, STATE } from "@/lib/dashboard/cookies"
import { servers, tokenRequest } from "@/lib/dashboard/oauth"

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin")
  const site = request.headers.get("sec-fetch-site")
  // Forms on pages with no-referrer may submit Origin: null.
  const sameOriginForm = (!origin || origin === "null") && site === "same-origin"
  if (site === "cross-site" || (origin !== request.nextUrl.origin && !sameOriginForm))
    return servers(request, "origin")

  const response = servers(request, undefined, request.nextUrl.searchParams.get("next"))
  clearCookie(response, SESSION)
  clearCookie(response, STATE)
  const token = readCookie(SESSION, request.cookies.get(SESSION)?.value)
  if (token) {
    // Local logout must succeed even when Discord is unavailable.
    await tokenRequest("revoke", { token, token_type_hint: "access_token" }).catch(() => null)
  }
  return response
}
