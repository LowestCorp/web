import { NextResponse } from "next/server"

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
  if (!ok) return new NextResponse(null, { status: 400 })
  try {
    const res = await fetch(url, { redirect: "error", next: { revalidate: 86400 } })
    const type = res.headers.get("content-type") || ""
    if (!res.ok || !type.startsWith("image/")) return new NextResponse(null, { status: 404 })
    const buf = await res.arrayBuffer()
    if (buf.byteLength > 5_000_000) return new NextResponse(null, { status: 413 })
    return new NextResponse(buf, { headers: { "Content-Type": type, "Cache-Control": "public, max-age=86400, immutable" } })
  } catch {
    return new NextResponse(null, { status: 502 })
  }
}
