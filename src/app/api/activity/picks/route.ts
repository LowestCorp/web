import { NextResponse } from "next/server"
import { mapDeezerTrack } from "@/lib/activity/deezer"

export const runtime = "nodejs"

const GENRES = new Set(["0", "132", "116", "152", "113", "165", "85", "106", "129"])

/** Listas de éxitos de Deezer (sin clave), cache 10 min. */
export async function GET(req: Request) {
  const g = new URL(req.url).searchParams.get("genre") || "0"
  const genre = GENRES.has(g) ? g : "0"
  try {
    const res = await fetch(`https://api.deezer.com/chart/${genre}/tracks?limit=30`, { next: { revalidate: 600 } })
    if (!res.ok) throw new Error(String(res.status))
    const json = await res.json()
    const tracks = (json?.data ?? []).map(mapDeezerTrack).filter(Boolean)
    return NextResponse.json({ tracks }, { headers: { "Cache-Control": "public, s-maxage=600, stale-while-revalidate=600" } })
  } catch {
    return NextResponse.json({ tracks: [] }, { status: 502 })
  }
}
