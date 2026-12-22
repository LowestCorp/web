import { botFetch, BotResponseError } from "@/lib/admin/bot"
import { getFreshSession } from "@/lib/dashboard/session"

// Keep the small Server Action limit for every other editor.
export async function PATCH(request: Request) {
  const id = new URL(request.url).searchParams.get("guild")
  const size = Number(request.headers.get("content-length"))
  const fail = (error: string) => Response.json({ ok: false, error }, { status: 400 })
  if (!id || !/^\d{17,20}$/.test(id) || request.headers.get("sec-fetch-site") !== "same-origin"
    || request.headers.get("content-type") !== "application/json" || !(size > 0 && size <= 3 * 1024 * 1024))
    return fail("Invalid profile request.")
  const session = await getFreshSession()
  if (!session?.guilds.some(g => g.id === id)) return fail("Sign in again to continue.")
  try {
    const chunk = new URL(request.url).searchParams.has("chunk")
    const data = await botFetch(`/dashboard/${id}/ext/profile${chunk ? "/upload" : ""}`, {
      method: chunk ? "POST" : "PATCH", headers: { "X-Discord-User-Id": session.user.id },
      body: await request.text(), signal: AbortSignal.timeout(65000),
    })
    return Response.json({ ok: true, data })
  } catch (e) {
    return fail(e instanceof BotResponseError && e.status < 500 ? e.message : "Could not confirm changes. Reload to check your profile.")
  }
}
