import type { NextRequest } from "next/server"
import { z } from "zod"
import { clearCookie, readCookie, SESSION, STATE, writeCookie } from "@/lib/dashboard/cookies"
import { linkRole } from "@/lib/dashboard/linked"
import { callbackUrl, NEXT, redirect, servers, tokenRequest } from "@/lib/dashboard/oauth"
import { DEVICE, submitVerification } from "@/lib/dashboard/verify"

const tokenSchema = z.object({
  access_token: z.string().min(1),
  expires_in: z.number().int().positive(),
})

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams
  const state = readCookie(STATE, request.cookies.get(STATE)?.value)
  const code = params.get("code")
  const finish = (error?: "state" | "denied" | "discord") => {
    const response = servers(request, error, request.cookies.get(NEXT)?.value)
    clearCookie(response, STATE)
    return response
  }

  if (!state || params.get("state") !== state) return finish("state")
  if (params.has("error") || !code || code.length > 512) return finish("denied")

  try {
    const result = await tokenRequest("exchange", {
      grant_type: "authorization_code",
      code,
      redirect_uri: callbackUrl(request),
    })
    const { access_token, expires_in } = tokenSchema.parse(await result.json())
    // Verification also uses the token once.
    const guild = /^verify:(\d{17,20})$/.exec(request.cookies.get(NEXT)?.value || "")?.[1]
    if (guild) {
      const address = process.env.VERCEL ? request.headers.get("x-vercel-forwarded-for") || request.headers.get("x-forwarded-for") : null
      const status = await submitVerification(access_token, guild, request.cookies.get(DEVICE)?.value, address)
      const done = redirect(new URL(`/verify/${guild}?status=${encodeURIComponent(status)}`, request.nextUrl.origin))
      clearCookie(done, STATE)
      return done
    }
    // Linked roles only need the token once: no dashboard session.
    if (request.cookies.get(NEXT)?.value === "linked") {
      const early = await linkRole(access_token)
      const done = redirect(new URL(`/linked?status=${early ? "ok" : "none"}`, request.nextUrl.origin))
      clearCookie(done, STATE)
      return done
    }
    const response = finish()
    writeCookie(response, SESSION, access_token, Math.min(expires_in, 8 * 3600))
    return response
  } catch {
    return finish("discord")
  }
}
