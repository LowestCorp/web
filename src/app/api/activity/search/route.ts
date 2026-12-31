import { NextResponse } from "next/server"
import { mapDeezerTrack } from "@/lib/activity/deezer"
import type { Track } from "@/lib/activity/types"

export const runtime = "nodejs"

export async function GET(req: Request) {
  const params = new URL(req.url).searchParams
  const artist = params.get("artist") || ""
  if (/^\d{1,12}$/.test(artist)) {
    const res = await fetch(`https://api.deezer.com/artist/${artist}/top?limit=25`, { next: { revalidate: 600 } }).catch(() => null)
    const json = res?.ok ? await res.json() : null
    return NextResponse.json({ tracks: (json?.data ?? []).map(mapDeezerTrack).filter(Boolean) })
  }
  const q = (params.get("q") || "").trim().slice(0, 100)
  if (params.get("type") === "artist") {
    const res = q.length < 2 ? null : await fetch(`https://api.deezer.com/search/artist?limit=6&q=${encodeURIComponent(q)}`, { next: { revalidate: 600 } }).catch(() => null)
    const json = res?.ok ? await res.json() : null
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return NextResponse.json({ artists: (json?.data ?? []).map((a: any) => ({ id: String(a.id), name: String(a.name ?? ""), picture: a.picture_medium || null })) })
  }
  if (params.get("type") === "album") {
    const res = q.length < 2 ? null : await fetch(`https://api.deezer.com/search/album?limit=18&q=${encodeURIComponent(q)}`, { next: { revalidate: 600 } }).catch(() => null)
    const json = res?.ok ? await res.json() : null
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return NextResponse.json({ albums: (json?.data ?? []).map((a: any) => ({ id: String(a.id), title: String(a.title ?? ""), artist: String(a.artist?.name ?? ""), art: a.cover_medium || null })) })
  }
  if (q.length < 2) return NextResponse.json({ tracks: [] })
  try {
    const res = await fetch(`https://api.deezer.com/search?limit=25&q=${encodeURIComponent(q)}`, { next: { revalidate: 120 } })
    if (!res.ok) throw new Error(String(res.status))
    const json = await res.json()
    const seen = new Set<string>()
    const tracks = (json?.data ?? []).map(mapDeezerTrack).filter((t: Track | null) => {
      const key = t && `${t.title}|${t.artist}`.toLowerCase()
      return key && !seen.has(key) && seen.add(key)
    })
    return NextResponse.json({ tracks })
  } catch {
    return NextResponse.json({ tracks: [] }, { status: 502 })
  }
}
