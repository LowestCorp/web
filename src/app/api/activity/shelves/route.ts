/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server"
import { deezer, releases } from "@/lib/activity/catalog"

export const runtime = "nodejs"

// Each shelf is a public Deezer playlist found by name. Its own picture is never used (third-party branding).
const FEATURED: [string, string][] = [
  ["newMusic", "new music friday"],
  ["lateNight", "late night"],
  ["party", "party hits"],
  ["throwbacks", "throwback hits"],
]
const CHARTS: [string, string][] = [
  ["worldwide", "top worldwide"],
  ["usa", "top usa"],
  ["latin", "top latino"],
  ["now", "hits of the moment"],
]
const MOODS: [string, string][] = [
  ["chill", "chill vibes"],
  ["workout", "workout motivation"],
  ["focus", "focus instrumental"],
  ["love", "love songs"],
  ["sleep", "sleep"],
]

const names = (tracks: any[]) => [...new Set<string>(tracks.map((t) => t?.artist?.name).filter(Boolean))].slice(0, 3)

async function shelf([key, q]: [string, string], cover = false) {
  const list = (await deezer(`search/playlist?limit=8&q=${encodeURIComponent(q)}`))?.data?.find((p: any) => p.nb_tracks >= 30)
  if (!list) return null
  const first = await deezer(`playlist/${list.id}/tracks?limit=8`)
  return { key, type: "playlist", id: String(list.id), count: Number(list.nb_tracks), art: cover ? first?.data?.[0]?.album?.cover_big ?? null : null, artists: names(first?.data ?? []) }
}

export async function GET() {
  const [chart, albums, featured, charts, moods] = await Promise.all([
    deezer("chart/0/tracks?limit=100"),
    releases(),
    Promise.all(FEATURED.map((s) => shelf(s, true))),
    Promise.all(CHARTS.map((s) => shelf(s))),
    Promise.all(MOODS.map((s) => shelf(s))),
  ])
  const top = chart?.data?.length
    ? { key: "charts", type: "chart", id: "0", count: chart.data.length, art: chart.data[0]?.album?.cover_big ?? null, artists: names(chart.data) }
    : null
  return NextResponse.json({ featured: [top, ...featured].filter(Boolean), charts: charts.filter(Boolean), moods: moods.filter(Boolean), releases: albums })
}
