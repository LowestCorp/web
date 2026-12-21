import { NextRequest, NextResponse } from "next/server"

/**
 * api.lowest.pro → la API del bot (la misma que /api/lowest en lowest.pro).
 * Así los transcripts quedan en https://api.lowest.pro/transcripts/<id>.
 */
const API = process.env.LOWEST_API_URL || "http://nc.lynxnodes.es:25578"

export function middleware(req: NextRequest) {
  const host = (req.headers.get("host") || "").toLowerCase()
  const path = req.nextUrl.pathname
  // Actividad de Discord: la URL raiz mapeada (<app>.discordsays.com/?frame_id=...) abre /activity.
  if (path === "/" && req.nextUrl.searchParams.has("frame_id") && req.nextUrl.searchParams.has("instance_id")) {
    const url = req.nextUrl.clone()
    url.pathname = "/activity"
    const res = NextResponse.rewrite(url)
    res.headers.set("Content-Security-Policy", "frame-ancestors https://*.discordsays.com https://discord.com; base-uri 'self'")
    res.headers.set("X-Robots-Tag", "noindex, nofollow")
    return res
  }
  // Proxy del bot para la Actividad: el Bearer del usuario de Discord SI se reenvia (el bot lo valida).
  if (!host.startsWith("api.") && /^\/api\/activity\/(?:state|control|queue)\/?$/.test(path)) {
    if (!["GET", "POST", "OPTIONS"].includes(req.method)) return new NextResponse(null, { status: 405 })
    const h = new Headers(req.headers)
    for (const name of ["cookie", "x-discord-user-id", "x-api-key", "x-admin-key"]) h.delete(name)
    return NextResponse.next({ request: { headers: h } })
  }
  if (!host.startsWith("api.") && !path.startsWith("/api/")) return NextResponse.next()
  // User sessions belong to the site. Never pass them through the public bot proxy.
  const headers = new Headers(req.headers)
  for (const name of ["cookie", "authorization", "x-discord-user-id", "x-api-key", "x-admin-key"]) headers.delete(name)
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

