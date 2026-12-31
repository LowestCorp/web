import type { Track } from "./types"

/* eslint-disable @typescript-eslint/no-explicit-any */
export function mapDeezerTrack(t: any): Track | null {
  if (!t?.title || !t?.link) return null
  return {
    title: String(t.title),
    artist: String(t.artist?.name ?? ""),
    artwork: t.album?.cover_big || t.album?.cover_medium || null,
    length: Math.round(Number(t.duration || 0) * 1000),
    url: String(t.link),
    ...(t.album?.id ? { albumId: String(t.album.id) } : {}),
    ...(t.artist?.id ? { artistId: String(t.artist.id) } : {}),
  }
}
