import { NextResponse } from "next/server"
import { deezer } from "@/lib/activity/catalog"
import { mapDeezerTrack } from "@/lib/activity/deezer"

export const runtime = "nodejs"

export async function GET(req: Request) {
  const p = new URL(req.url).searchParams
  const type = p.get("type") || ""
  const id = p.get("id") || ""
  if (!["album", "playlist", "chart"].includes(type) || !/^\d{1,16}$/.test(id)) return NextResponse.json({ tracks: [] }, { status: 400 })
  if (type === "album") {
    const album = await deezer(`album/${id}`)
    // Album tracks come without their cover.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const tracks = (album?.tracks?.data ?? []).map((t: any) => mapDeezerTrack({ ...t, album: { id: album.id, cover_big: album.cover_big } })).filter(Boolean)
    return NextResponse.json({ title: album?.title ?? "", artist: album?.artist?.name ?? "", art: album?.cover_big ?? null, tracks })
  }
  const json = await deezer(type === "chart" ? "chart/0/tracks?limit=100" : `playlist/${id}/tracks?limit=100`)
  return NextResponse.json({ tracks: (json?.data ?? []).map(mapDeezerTrack).filter(Boolean) })
}