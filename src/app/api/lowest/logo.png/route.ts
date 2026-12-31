const API = process.env.LOWEST_API_URL || "http://nc.lynxnodes.es:25578"

export const dynamic = "force-dynamic"

// The bot draws the logo; the saved copy covers it while the bot is offline.
export async function GET(req: Request) {
  try {
    const res = await fetch(`${API}/lowest/logo.png${new URL(req.url).search}`, { cache: "no-store", signal: AbortSignal.timeout(4000) })
    const type = res.headers.get("content-type") || ""
    if (res.ok && type.startsWith("image/"))
      return new Response(await res.arrayBuffer(), {
        headers: { "Content-Type": type, "Cache-Control": res.headers.get("cache-control") || "public, max-age=300" },
      })
  } catch {}
  return new Response(null, { status: 307, headers: { Location: "/lowest.png", "Cache-Control": "no-store" } })
}
