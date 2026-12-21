import { NextResponse } from "next/server"
import { readLimited } from "@/lib/activity/read-limited"

export const runtime = "nodejs"

// Discord bloquea hosts externos dentro de la Actividad: las portadas pasan por aquí.
const HOSTS = ["dzcdn.net", "ytimg.com", "googleusercontent.com", "scdn.co", "mzstatic.com", "sndcdn.com", "discordapp.com", "discordapp.net", "lowest.pro"]

export async function GET(req: Request) {
  const raw = new URL(req.url).searchParams.get("u") || ""
  let url: URL
  try {
    url = new URL(raw)
  } catch {
    return new NextResponse(null, { status: 400 })
  }
  const ok = url.protocol === "https:" && !url.port && HOSTS.some((h) => url.hostname === h || url.hostname.endsWith("." + h))
  if (!ok || raw.length > 2048 || url.username || url.password ||
      (url.hostname.endsWith("lowest.pro") && (url.hostname !== "lowest.pro" || url.pathname.startsWith("/api/"))))
    return new NextResponse(null, { status: 400 })
  try {
    const res = await fetch(url, { redirect: "error", cache: "no-store", signal: AbortSignal.timeout(8000) })
    const type = res.headers.get("content-type")?.split(";")[0].trim() || ""
    if (!res.ok || !/^image\/(?:jpeg|png|webp|avif|gif)$/i.test(type)) {
      await res.body?.cancel()
      return new NextResponse(null, { status: 404 })
    }
    const buf = await readLimited(res, 5_000_000)
    if (!buf) return new NextResponse(null, { status: 413 })
    return new NextResponse(buf, { headers: { "Content-Type": type, "Cache-Control": "public, max-age=86400, immutable" } })
  } catch {
    return new NextResponse(null, { status: 502 })
  }
}
