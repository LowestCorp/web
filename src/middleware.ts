import { NextRequest, NextResponse } from "next/server"

/**
 * api.lowest.pro → la API del bot (la misma que /api/lowest en lowest.pro).
 * Así los transcripts quedan en https://api.lowest.pro/transcripts/<id>.
 */
const API = process.env.LOWEST_API_URL || "http://nc.lynxnodes.es:25578"

// Por instancia; complementar con el firewall de Vercel para límites globales.
const buckets = new Map<string, number>()
let minute = 0
function limited(req: NextRequest, group: string, max: number, id?: string) {
  const now = Math.floor(Date.now() / 60000)
  if (now !== minute) { buckets.clear(); minute = now }
  const ip = process.env.VERCEL ? req.headers.get("x-vercel-forwarded-for") || req.headers.get("x-forwarded-for") : "local"
  const key = `${group}:${id || ip}`
  const count = buckets.get(key) || 0
  if (!count && buckets.size >= 10000) return true
  buckets.set(key, count + 1)
  return count >= max
}

export function middleware(req: NextRequest) {
  const host = (req.headers.get("host") || "").toLowerCase()
  const path = req.nextUrl.pathname
  // Old privacy address, still registered in places like the Discord portal.
  if (path === "/policy") return NextResponse.redirect(new URL("/privacy", req.url), 308)
  // transcripts.lowest.pro opens the transcripts page.
  if (host.startsWith("transcripts.") && (path === "/" || path === "/dashboard")) {
    const url = req.nextUrl.clone()
    url.pathname = "/transcripts"
    return NextResponse.redirect(url)
  }
  const token = !host.startsWith("api.") && /^\/api\/activity\/token\/?$/.test(path)
  const action = req.method === "POST" && !host.startsWith("api.") &&
    (req.headers.has("next-action") || /^\/(dashboard|admin)(\/|$)/.test(path))
  if (action) {
    const origin = req.headers.get("origin")
    if (origin !== req.nextUrl.origin && !((!origin || origin === "null") && req.headers.get("sec-fetch-site") === "same-origin"))
      return new NextResponse(null, { status: 403 })
  }
  // Dentro de la Actividad todo llega por el proxy de Discord (IPs compartidas entre usuarios):
  // el estado/control se limita por usuario (token) y el resto con un margen amplio.
  const bearer = !host.startsWith("api.") && /^\/api\/activity\/(?:state|control|queue|foryou)\/?$/.test(path)
    ? req.headers.get("authorization") : null
  const shared = !host.startsWith("api.") && path.startsWith("/api/activity/")
  if (token ? limited(req, "activity-oauth", 300)
    : path.startsWith("/auth/discord") ? limited(req, "oauth", 30)
    : bearer ? limited(req, "activity-user", 200, bearer.slice(-64)) || limited(req, "activity-bot", 6000)
    : shared ? limited(req, "activity", 3000)
    : action ? limited(req, "action", 120)
    : path.startsWith("/api/") && limited(req, "api", 300))
    return new NextResponse(null, { status: 429, headers: { "Retry-After": "60", "Cache-Control": "no-store" } })
  if (token) return NextResponse.next()
  // Actividad de Discord: la URL raiz mapeada (<app>.discordsays.com/?frame_id=...) abre /activity.
  if (path === "/" && req.nextUrl.searchParams.has("frame_id") && req.nextUrl.searchParams.has("instance_id")) {
    const url = req.nextUrl.clone()
    url.pathname = "/activity"
    return NextResponse.rewrite(url)
  }
  // API de la Actividad hacia el bot (route handlers con conexión privada): el Bearer del usuario SI pasa.
  if (!host.startsWith("api.") && /^\/api\/activity\/(?:state|control|queue|foryou)\/?$/.test(path)) {
    if (!["GET", "POST", "OPTIONS"].includes(req.method)) return new NextResponse(null, { status: 405 })
    const h = new Headers(req.headers)
    for (const name of ["cookie", "x-discord-user-id", "x-api-key", "api_key", "x-admin-key"]) h.delete(name)
    return NextResponse.next({ request: { headers: h } })
  }
  if (!host.startsWith("api.") && !path.startsWith("/api/")) return NextResponse.next()
  // User sessions belong to the site. Never pass them through the public bot proxy.
  const headers = new Headers(req.headers)
  for (const name of ["cookie", "authorization", "x-discord-user-id", "x-api-key", "api_key", "x-admin-key"]) headers.delete(name)
  const request = { headers }
  if (/^\/(?:api\/)?(?:lowest\/)?dashboard(?:\/|$)/i.test(path)) return new NextResponse(null, { status: 404 })
  if (!["GET", "HEAD", "OPTIONS"].includes(req.method) &&
      !(req.method === "POST" && /^\/(?:api\/)?(?:lowest\/)?badges\/?$/.test(path))) {
    return new NextResponse(null, { status: 405 })
  }
  if (!host.startsWith("api.")) return NextResponse.next({ request })
  const url = new URL(API)
  url.pathname = path
  url.search = req.nextUrl.search
  return NextResponse.rewrite(url, { request })
}

export const config = {
  matcher: "/:path*",
}

