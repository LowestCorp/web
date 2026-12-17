import { NextRequest, NextResponse } from "next/server"

/**
 * api.lowest.pro → la API del bot (la misma que /api/lowest en lowest.pro).
 * Así los transcripts quedan en https://api.lowest.pro/transcripts/<id>.
 */
const API = process.env.LOWEST_API_URL || "http://nc.lynxnodes.es:25578"

export function middleware(req: NextRequest) {
  const host = (req.headers.get("host") || "").toLowerCase()
  if (!host.startsWith("api.")) return NextResponse.next()
  const url = new URL(req.nextUrl.pathname + req.nextUrl.search, API)
  return NextResponse.rewrite(url)
}

export const config = {
  matcher: "/:path*",
}
