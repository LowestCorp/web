import { NextRequest, NextResponse } from "next/server"

/**
 * api.lowest.pro → la API del bot (la misma que /api/lowest en lowest.pro).
 * Así los transcripts quedan en https://api.lowest.pro/transcripts/<id>.
 */
const API = process.env.LOWEST_API_URL || "http://nc.lynxnodes.es:25578"

export function middleware(req: NextRequest) {
  const host = (req.headers.get("host") || "").toLowerCase()
  const path = req.nextUrl.pathname
  if (!host.startsWith("api.") && !path.startsWith("/api/")) return NextResponse.next()
  if (!["GET", "HEAD", "OPTIONS"].includes(req.method) &&
      !(req.method === "POST" && /^\/(?:api\/)?(?:lowest\/)?badges\/?$/.test(path))) {
    return new NextResponse(null, { status: 405 })
  }
  if (!host.startsWith("api.")) return NextResponse.next()
  const url = new URL(API)
  url.pathname = path
  url.search = req.nextUrl.search
  return NextResponse.rewrite(url)
}

export const config = {
  matcher: "/:path*",
}
