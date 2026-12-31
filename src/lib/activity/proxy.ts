import "server-only"
import { botUserRequest } from "@/lib/admin/bot"
import { readLimited } from "./read-limited"

function reply(status: number, body: string) {
  return new Response(body, { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } })
}
const fail = (status: number, error: string) => reply(status, JSON.stringify({ error }))

/** Forwards to the bot with the user's Discord token, private channel only. */
export async function forwardActivity(req: Request, op: "state" | "control" | "queue" | "foryou" | "data" | "act" | "upload") {
  const authorization = req.headers.get("authorization") || ""
  if (!/^Bearer [A-Za-z0-9._~+/=-]{8,512}$/.test(authorization)) return fail(401, "Invalid or missing token")
  const headers: Record<string, string> = { Authorization: authorization }
  let path = `/activity/${op}`
  let body: string | undefined
  if (req.method === "GET") {
    const guildId = new URL(req.url).searchParams.get("guildId") || ""
    if (!/^\d{17,20}$/.test(guildId)) return fail(400, "guildId is required")
    path += `?guildId=${guildId}`
    const view = new URL(req.url).searchParams.get("view") || ""
    if (op === "data") {
      if (!/^[a-z]{1,16}$/.test(view)) return fail(400, "view is required")
      path += `&view=${view}`
    }
  } else {
    if (!/^application\/json(?:;|$)/i.test(req.headers.get("content-type") || "")) return fail(415, "JSON required")
    const bytes = await readLimited(req, op === "upload" ? 2_200_000 : op === "act" ? 65_536 : 4096)
    if (!bytes) return fail(413, "Request too large")
    body = bytes.toString("utf8")
    headers["Content-Type"] = "application/json"
  }
  try {
    // The bot can take up to 20 s.
    const res = await botUserRequest(path, { method: req.method, headers, body, signal: AbortSignal.timeout(op === "state" ? 10000 : 25000) })
    return reply(res.status, await res.text())
  } catch (error) {
    console.error("[activity]", op, error instanceof Error ? error.message : "request failed")
    return fail(503, "The bot is not reachable")
  }
}
