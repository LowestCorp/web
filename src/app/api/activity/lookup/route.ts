import { NextResponse } from "next/server"
import { deezer } from "@/lib/activity/catalog"

export const runtime = "nodejs"

/** Album and artist of a song that only carries its name. */
export async function GET(req: Request) {
  const p = new URL(req.url).searchParams
  const q = `${p.get("title") || ""} ${p.get("artist") || ""}`.trim().slice(0, 150)
  const hit = q.length < 2 ? null : (await deezer(`search?limit=1&q=${encodeURIComponent(q)}`))?.data?.[0]
  return NextResponse.json({
    albumId: hit?.album?.id ? String(hit.album.id) : null,
    artistId: hit?.artist?.id ? String(hit.artist.id) : null,
    artist: hit?.artist?.name ?? null,
  })
}