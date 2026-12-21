import { NextResponse } from "next/server"

export const runtime = "nodejs"

/** Letras vía LRCLIB (sin clave). */
export async function GET(req: Request) {
  const p = new URL(req.url).searchParams
  const title = (p.get("title") || "").slice(0, 150)
  const artist = (p.get("artist") || "").slice(0, 150)
  if (!title) return NextResponse.json({ lyrics: null })
  try {
    const res = await fetch(
      `https://lrclib.net/api/search?track_name=${encodeURIComponent(title)}&artist_name=${encodeURIComponent(artist)}`,
      { next: { revalidate: 3600 }, headers: { "User-Agent": "lowest-activity" } },
    )
    const list = res.ok ? await res.json() : []
    const hit = Array.isArray(list) ? list.find((x: { plainLyrics?: string }) => x?.plainLyrics) : null
    return NextResponse.json({ lyrics: hit?.plainLyrics ?? null })
  } catch {
    return NextResponse.json({ lyrics: null })
  }
}
