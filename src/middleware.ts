import { BOT_API, host, urls } from "@/lib/site/env"
import { NextRequest, NextResponse } from "next/server"

/** api.lowest.pro proxies the bot API. */
const API = BOT_API
const SITE = host(urls.site)

// Per instance; use Vercel's firewall for global limits.
const buckets = new Map<string, number>()
// Made-up tokens must not fill the table everyone else uses.
const tokens = new Map<string, number>()
let minute = 0
function limited(req: NextRequest, group: string, max: number, id?: string) {
  const now = Math.floor(Date.now() / 60000)
  if (now !== minute) { buckets.clear(); tokens.clear(); minute = now }
  const ip = process.env.VERCEL ? req.headers.get("x-vercel-forwarded-for") || req.headers.get("x-forwarded-for") : "local"
  const key = `${group}:${id || ip}`
  const map = id ? tokens : buckets
  const count = map.get(key) || 0
  if (!count && map.size >= 10000) return true
  map.set(key, count + 1)
  return count >= max
}

const isSite = (name: string) => name === SITE || name === `www.${SITE}`

export function middleware(req: NextRequest) {
  const name = (req.headers.get("host") || "").toLowerCase()
  const path = req.nextUrl.pathname
  if (name.startsWith("api.") && ["GET", "HEAD"].includes(req.method)) {
    // The page's own files come from this site, not from the bot.
    if (path.startsWith("/_next/") || path === "/favicon.ico" || path === "/lowest.png") return NextResponse.next()
    // The page's menu links are prefetched; the bot has nothing to answer there.
    if (req.headers.has("rsc")) return new NextResponse(null, { status: 404 })
    // People opening the API see a page; programs keep getting JSON.
    if (path === "/" && req.headers.get("accept")?.includes("text/html")) {
      const response = NextResponse.rewrite(new URL("/api-home", req.url))
      response.headers.set("Vary", "Accept")
      response.headers.set("Cache-Control", "private, no-store")
      return response
    }
  }
  // Old privacy URL, still registered in places like the Discord portal.
  if (path === "/policy") return NextResponse.redirect(new URL("/privacy", req.url), 308)
  // Transcripts live on transcripts.lowest.pro only; older links are redirected there.
  const old = /^\/transcripts(?:\/([a-z0-9]{20}))?\/?$/i.exec(path)
  if (old && (isSite(name) || (old[1] && /^(api|transcripts)\./.test(name))))
    return NextResponse.redirect(new URL(`/${old[1] || ""}${req.nextUrl.search}`, urls.transcripts), 308)
  if (name.startsWith("transcripts.")) {
    // One transcript, served by the bot. The session cookie never goes there.
    if (/^\/[a-z0-9]{20}$/i.test(path)) {
      const headers = new Headers(req.headers)
      for (const name of ["cookie", "authorization"]) headers.delete(name)
      return NextResponse.rewrite(new URL(`/transcripts${path}${req.nextUrl.search}`, API), { request: { headers } })
    }
    // The page lives at the root; /transcripts never shows in the address.
    const to = (pathname: string) => {
      const url = req.nextUrl.clone()
      url.pathname = pathname
      return url
    }
    if (path === "/") return NextResponse.rewrite(to("/transcripts"))
    if (path === "/transcripts" || path === "/dashboard") return NextResponse.redirect(to("/"))
  }
  // The dashboard lives on dash.lowest.pro only.
  if (isSite(name) && /^\/dashboard(\/|$)/.test(path) && ["GET", "HEAD"].includes(req.method))
    return NextResponse.redirect(new URL(path + req.nextUrl.search, urls.dashboard))
  // On dash.lowest.pro the dashboard has no /dashboard prefix: /dashboard/x is shown as /x.
  const dash = name.startsWith("dash.")
  const page = /^\/(?:\d{17,20}|premium|settings|studio|white-label)?$/
  const clean = path.replace(/^\/dashboard\/?/, "/")
  if (dash && clean !== path && page.test(clean) && ["GET", "HEAD"].includes(req.method))
    return NextResponse.redirect(new URL(clean + req.nextUrl.search, req.url))
  const inner = dash && page.test(path) && !req.nextUrl.searchParams.has("frame_id") ? `/dashboard${path === "/" ? "" : path}` : null
  const token = !name.startsWith("api.") && /^\/api\/activity\/token\/?$/.test(path)
  const action = req.method === "POST" && !name.startsWith("api.") &&
    (req.headers.has("next-action") || /^\/(dashboard|admin)(\/|$)/.test(inner || path))
  if (action) {
    const origin = req.headers.get("origin")
    if (origin !== req.nextUrl.origin && !((!origin || origin === "null") && req.headers.get("sec-fetch-site") === "same-origin"))
      return new NextResponse(null, { status: 403 })
  }
  // Activity IPs are shared by Discord's proxy, so limit by user token.
  const bearer = !name.startsWith("api.") && /^\/api\/activity\/(?:state|control|queue|foryou|data|act|upload)\/?$/.test(path)
    ? req.headers.get("authorization") : null
  const shared = !name.startsWith("api.") && path.startsWith("/api/activity/")
  if (token ? limited(req, "activity-oauth", 300)
    : path.startsWith("/auth/discord") ? limited(req, "oauth", 30)
    : path.startsWith("/verify/") ? limited(req, "verify", 30)
    : bearer ? limited(req, "activity-user", 200, bearer.slice(-64)) || limited(req, "activity-bot", 6000)
    : shared ? limited(req, "activity", 3000)
    : action ? limited(req, "action", 120)
    : /^\/api\//i.test(path) && limited(req, "api", 300))
    return new NextResponse(null, { status: 429, headers: { "Retry-After": "60", "Cache-Control": "no-store" } })
  if (token) return NextResponse.next()
  if (inner) {
    const response = NextResponse.rewrite(new URL(inner + req.nextUrl.search, req.url))
    response.headers.set("X-Robots-Tag", "noindex, nofollow")
    response.headers.set("Referrer-Policy", "no-referrer")
    response.headers.set("Cache-Control", "private, no-store")
    return response
  }
  // The Activity's mapped root URL opens /activity.
  if (path === "/" && req.nextUrl.searchParams.has("frame_id") && req.nextUrl.searchParams.has("instance_id")) {
    const url = req.nextUrl.clone()
    url.pathname = "/activity"
    return NextResponse.rewrite(url)
  }
  if (!name.startsWith("api.") && /^\/api\/activity\/(?:state|control|queue|foryou|data|act|upload)\/?$/.test(path)) {
    if (!["GET", "POST", "OPTIONS"].includes(req.method)) return new NextResponse(null, { status: 405 })
    const h = new Headers(req.headers)
    for (const name of ["cookie", "x-discord-user-id", "x-api-key", "api_key", "x-admin-key"]) h.delete(name)
    return NextResponse.next({ request: { headers: h } })
  }
  if (!name.startsWith("api.") && !/^\/api\//i.test(path)) return NextResponse.next()
  // Never pass user sessions through the public bot proxy.
  const headers = new Headers(req.headers)
  for (const name of ["cookie", "authorization", "x-discord-user-id", "x-api-key", "api_key", "x-admin-key"]) headers.delete(name)
  const request = { headers }
  if (/^\/(?:api\/)?(?:lowest\/)?dashboard(?:\/|$)/i.test(path)) return new NextResponse(null, { status: 404 })
  if (!["GET", "HEAD", "OPTIONS"].includes(req.method) &&
      !(req.method === "POST" && /^\/(?:api\/)?(?:lowest\/)?badges\/?$/.test(path))) {
    return new NextResponse(null, { status: 405 })
  }
  if (!name.startsWith("api.")) return NextResponse.next({ request })
  const url = new URL(API)
  // The site's pages call /api/lowest/…, which the bot serves as /lowest/….
  url.pathname = path.replace(/^\/api(?=\/lowest\/)/, "")
  url.search = req.nextUrl.search
  return NextResponse.rewrite(url, { request })
}

export const config = {
  matcher: "/:path*",
}

