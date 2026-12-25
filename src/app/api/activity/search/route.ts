import { NextResponse } from "next/server"
import { mapDeezerTrack } from "@/lib/activity/deezer"
import type { Track } from "@/lib/activity/types"

export const runtime = "nodejs"

export async function GET(req: Request) {
  const q = (new URL(req.url).searchParams.get("q") || "").trim().slice(0, 100)
  if (q.length < 2) return NextResponse.json({ tracks: [] })
  try {
    const res = await fetch(`https://api.deezer.com/search?limit=25&q=${encodeURIComponent(q)}`, { next: { revalidate: 120 } })
    if (!res.ok) throw new Error(String(res.status))
    const json = await res.json()
    // Deezer repite la misma canción en varios álbumes: se deja la primera de cada una.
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
