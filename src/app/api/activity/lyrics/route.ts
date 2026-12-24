import { NextResponse } from "next/server"

export const runtime = "nodejs"

type Hit = { plainLyrics?: string; syncedLyrics?: string; duration?: number }

/** "[01:02.50] text" → { at: 62500, text } */
function parseLrc(lrc: string) {
  return lrc.split("\n").flatMap(row => {
    const m = row.match(/^\[(\d+):(\d+(?:\.\d+)?)\]\s?(.*)$/)
    return m ? [{ at: Math.round((Number(m[1]) * 60 + Number(m[2])) * 1000), text: m[3].trim() }] : []
  })
}

/** Letras vía LRCLIB (sin clave). */
export async function GET(req: Request) {
  const p = new URL(req.url).searchParams
  const title = (p.get("title") || "").slice(0, 150)
  const artist = (p.get("artist") || "").slice(0, 150)
  if (!title) return NextResponse.json({ lyrics: null })
  const seconds = Number(p.get("length")) / 1000 || 0
  try {
    const res = await fetch(
      `https://lrclib.net/api/search?track_name=${encodeURIComponent(title)}&artist_name=${encodeURIComponent(artist)}`,
      { next: { revalidate: 3600 }, headers: { "User-Agent": "lowest-activity" } },
    )
    const list = res.ok ? await res.json() : []
    const all: Hit[] = Array.isArray(list) ? list : []
    // Timed lyrics only fit a version of (almost) the same length.
    const off = (x: Hit) => Math.abs((x.duration ?? 0) - seconds)
    const timed = all.filter(x => x?.syncedLyrics && (!seconds || off(x) <= 4)).sort((a, b) => off(a) - off(b))[0]
    const plain = timed?.plainLyrics ?? all.find(x => x?.plainLyrics)?.plainLyrics ?? null
    return NextResponse.json({ lyrics: plain, lines: timed ? parseLrc(timed.syncedLyrics!) : null })
  } catch {
    return NextResponse.json({ lyrics: null })
  }
}
