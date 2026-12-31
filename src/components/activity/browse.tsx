"use client"

import { createContext, useContext, useEffect, useState } from "react"
import { Disc3, ListPlus, ListStart, MoreHorizontal, Plus, Trash2, User, X, ArrowUp, ArrowDown } from "lucide-react"
import type { ActivityApi } from "@/lib/activity/use-activity"
import type { Track } from "@/lib/activity/types"
import { useMessages } from "@/components/site/locale"
import { hubMessages, type HubKey } from "@/lib/i18n/areas/activity-hub"
import { activityMessages, type ActivityKey } from "@/lib/i18n/areas/activity"
import { Cover, TrackRow, chip, iconBtn, primary } from "./parts"
import { ShelfArt } from "./shelf-art"

/** Something openable: an album, a shelf or an artist's top songs. */
export interface Collection { type: "album" | "playlist" | "chart" | "artist"; id: string; title: string; sub?: string; art?: string | null }

export interface Ui { open: (c: Collection) => void; saveTo: (t: Track) => void; addSong: () => void }
export const UiContext = createContext<Ui>({ open: () => {}, saveTo: () => {}, addSong: () => {} })
export const useUi = () => useContext(UiContext)

/** Outside Discord songs are added one by one; inside, as one list. */
export async function addMany(api: ActivityApi, tracks: Track[], extra: { position?: "next"; shuffle?: boolean } = {}) {
  if (api.mode === "demo") return tracks.forEach((t) => api.enqueue(t))
  await api.act({ type: "queue.tracks", tracks, ...extra })
}

/** Per-song menu. `queued` is its position when it is already in the queue. */
export function TrackMenu({ api, track, queued }: { api: ActivityApi; track: Track; queued?: number }) {
  const t = useMessages(hubMessages)
  const base = useMessages(activityMessages)
  const ui = useUi()
  const [open, setOpen] = useState(false)
  const key = track.url || track.title
  const go = async (kind: "album" | "artist") => {
    let id = kind === "album" ? track.albumId : track.artistId
    if (!id) {
      const res = await fetch(`/api/activity/lookup?title=${encodeURIComponent(track.title)}&artist=${encodeURIComponent(track.artist)}`).then((r) => r.json()).catch(() => null)
      id = kind === "album" ? res?.albumId : res?.artistId
    }
    if (id) ui.open({ type: kind, id, title: kind === "artist" ? track.artist : "", art: track.artwork })
  }
  const items: [HubKey | ActivityKey, typeof Plus, (() => void) | null, boolean?][] = [
    ["menu.playNext", ListStart, queued === undefined ? () => api.enqueue(track, "next") : queued > 0 ? () => api.control("move", { from: queued, to: 0 }, key) : null],
    ["menu.queue", Plus, queued === undefined ? () => api.enqueue(track) : null],
    ["lib.saveTo", ListPlus, api.mode === "discord" ? () => ui.saveTo(track) : null],
    ["menu.album", Disc3, () => go("album")],
    ["menu.artist", User, () => go("artist")],
    ...(queued === undefined ? [] : [
      ["queue.moveUp", ArrowUp, queued > 0 ? () => api.control("move", { from: queued, to: queued - 1 }, key) : null],
      ["queue.moveDown", ArrowDown, queued < api.state.queue.length - 1 ? () => api.control("move", { from: queued, to: queued + 1 }, key) : null],
      ["queue.remove", Trash2, () => api.control("remove", queued, key), true],
    ] as [ActivityKey, typeof Plus, (() => void) | null, boolean?][]),
  ]
  const label = (id: HubKey | ActivityKey) => (id.startsWith("queue.") ? base(id as ActivityKey) : t(id as HubKey))
  return (
    <div className="relative" onClick={(e) => e.stopPropagation()}>
      <button aria-label={t("menu.more")} title={t("menu.more")} aria-expanded={open} className={iconBtn} onClick={() => setOpen((v) => !v)}><MoreHorizontal className="h-4 w-4" /></button>
      {open && <>
        <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
        <div className="lw-pop absolute right-0 top-9 z-50 w-52 rounded-2xl border border-white/10 bg-[#1a1522] p-1.5 text-sm shadow-2xl">
          {items.map(([id, Icon, run, danger]) => (
            <button key={id} disabled={!run} className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left hover:bg-white/10 disabled:opacity-35 ${danger ? "text-red-400" : ""}`} onClick={() => { setOpen(false); run?.() }}>
              <Icon className="h-4 w-4" />{label(id)}
            </button>
          ))}
        </div>
      </>}
    </div>
  )
}

/** Pick songs or add them all. */
export function CollectionView({ api, item, onClose }: { api: ActivityApi; item: Collection; onClose: () => void }) {
  const t = useMessages(hubMessages)
  const [data, setData] = useState<{ title?: string; artist?: string; art?: string | null; tracks: Track[] } | null>(null)
  const [picked, setPicked] = useState<number[]>([])
  useEffect(() => {
    let dead = false
    setData(null)
    setPicked([])
    const url = item.type === "artist" ? `/api/activity/search?artist=${item.id}` : `/api/activity/collection?type=${item.type}&id=${item.id}`
    fetch(url).then((r) => r.json()).then((j) => !dead && setData({ ...j, tracks: j.tracks ?? [] })).catch(() => !dead && setData({ tracks: [] }))
    return () => { dead = true }
  }, [item.type, item.id])
  const tracks = data?.tracks ?? []
  const chosen = picked.length ? tracks.filter((_, i) => picked.includes(i)) : tracks
  return (
    <div role="dialog" aria-modal className="lw-in absolute inset-0 z-30 flex flex-col bg-[#0c0914]/95 backdrop-blur-xl">
      <div className="flex items-center gap-3 p-4">
        <Cover src={data?.art ?? item.art ?? data?.tracks[0]?.artwork} className="h-20 w-20 rounded-xl" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-xl font-bold">{data?.title || item.title}</p>
          <p className="truncate text-sm text-white/60">{data?.artist || item.sub}</p>
          {data && <p className="text-xs text-white/50">{t("lib.songs", { count: tracks.length })}</p>}
        </div>
        <button aria-label={t("lib.close")} className={iconBtn} onClick={onClose}><X className="h-4 w-4" /></button>
      </div>
      <div className="flex flex-wrap gap-2 px-4 pb-2">
        <button disabled={!tracks.length} className={`${primary} disabled:opacity-40`} onClick={() => addMany(api, chosen)}>
          {picked.length ? t("lib.addSelected", { count: picked.length }) : t("lib.playAll")}
        </button>
        <button disabled={!tracks.length} className={chip(false)} onClick={() => addMany(api, chosen, { position: "next" })}>{t("lib.playNext", { count: chosen.length })}</button>
        <button className={chip(picked.length === tracks.length && tracks.length > 0)} onClick={() => setPicked(picked.length === tracks.length ? [] : tracks.map((_, i) => i))}>{t("collection.select")}</button>
      </div>
      <div className="flex-1 overflow-y-auto px-2 pb-4">
        {!data && <p className="p-3 text-sm text-white/50">…</p>}
        {tracks.map((track, i) => (
          <TrackRow key={`${track.url ?? track.title}-${i}`} t={track}
            onClick={() => setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]))}
            right={<>
              <input type="checkbox" readOnly checked={picked.includes(i)} className="accent-[var(--accent)]" />
              <TrackMenu api={api} track={track} />
            </>} />
        ))}
      </div>
    </div>
  )
}

interface Shelf { key: string; type: "chart" | "playlist"; id: string; count: number; art: string | null; artists: string[] }
export interface Release { id: string; title: string; artist: string; art: string | null }

const TINT = ["#d9ccf5", "#c7a6ff", "#a9a4ee", "#e7a6d8", "#f0b7a4", "#b8d8f0", "#cfe8a9", "#f2d58c"]

/** Coloured spine with the count and name, cover art beside it. */
function ShelfCard({ shelf, tint, big }: { shelf: Shelf; tint: string; big?: boolean }) {
  const t = useMessages(hubMessages)
  const ui = useUi()
  const title = t(`shelf.${shelf.key}` as HubKey)
  return (
    <div className={`shrink-0 ${big ? "w-48 sm:w-56" : "w-32 sm:w-36"}`}>
      <button onClick={() => ui.open({ type: shelf.type, id: shelf.id, title, art: shelf.art })} aria-label={title}
        className={`flex w-full overflow-hidden rounded-2xl text-black shadow-lg transition duration-200 hover:-translate-y-1 active:scale-95 ${big ? "h-52 sm:h-60" : "h-32 sm:h-36"}`} style={{ background: tint }}>
        <span className="flex w-10 shrink-0 flex-col items-center justify-between py-2.5">
          <span className="text-center text-[10px] font-medium leading-tight"><b className={`block ${big ? "text-sm" : "text-[11px]"}`}>{shelf.count}</b>{big && t("shelf.songs")}</span>
          <span className={`rotate-180 whitespace-nowrap font-bold [writing-mode:vertical-rl] ${big ? "text-lg" : "text-xs"}`}>{title}</span>
        </span>
        {shelf.art ? <Cover src={shelf.art} className="h-full min-w-0 flex-1" /> : <ShelfArt name={shelf.key} className="h-full min-w-0 flex-1" />}
      </button>
      <p className="mt-1.5 line-clamp-2 text-xs text-white/60">{shelf.artists.length ? t("shelf.andMore", { names: shelf.artists.join(", ") }) : title}</p>
    </div>
  )
}

function Row({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <section className="mt-5">
      {title && <h2 className="mb-2 text-lg font-bold">{title}</h2>}
      <div className="flex gap-3 overflow-x-auto pb-2 [scrollbar-width:none]">{children}</div>
    </section>
  )
}

export function Shelves() {
  const t = useMessages(hubMessages)
  const [data, setData] = useState<{ featured: Shelf[]; charts: Shelf[]; moods: Shelf[]; releases: Release[] } | null>(null)
  useEffect(() => { fetch("/api/activity/shelves").then((r) => r.json()).then(setData).catch(() => setData({ featured: [], charts: [], moods: [], releases: [] })) }, [])
  if (!data) return (
    <div className="mt-5 flex gap-3 overflow-hidden" aria-hidden>
      {[0, 1, 2, 3, 4].map((i) => <div key={i} className="h-52 w-48 shrink-0 animate-pulse rounded-2xl bg-white/5 sm:h-60 sm:w-56" />)}
    </div>
  )
  return (
    <div className="lw-in">
      <Row>{data.featured.map((s, i) => <ShelfCard key={s.key} shelf={s} tint={TINT[i % TINT.length]} big />)}</Row>
      <Albums title={t("home.newMusic")} albums={data.releases} />
      {data.charts.length > 0 && <Row title={t("shelf.charts")}>{data.charts.map((s, i) => <ShelfCard key={s.key} shelf={s} tint={TINT[(i + 2) % TINT.length]} />)}</Row>}
      {data.moods.length > 0 && <Row title={t("home.moods")}>{data.moods.map((s, i) => <ShelfCard key={s.key} shelf={s} tint={TINT[(i + 4) % TINT.length]} />)}</Row>}
    </div>
  )
}

export function Albums({ title, albums }: { title: string; albums: Release[] }) {
  const t = useMessages(hubMessages)
  const ui = useUi()
  const [all, setAll] = useState(false)
  if (!albums.length) return null
  return (
    <section className="mt-5">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-lg font-bold">{title}</h2>
        <button onClick={() => setAll((v) => !v)} className="text-xs text-white/60 hover:text-white">{t(all ? "home.showLess" : "home.showAll")}</button>
      </div>
      <div className={all ? "grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-8" : "flex gap-3 overflow-x-auto pb-2 [scrollbar-width:none]"}>
        {albums.map((a) => (
          <button key={a.id} onClick={() => ui.open({ type: "album", id: a.id, title: a.title, sub: a.artist, art: a.art })} className={`min-w-0 text-left transition hover:-translate-y-0.5 ${all ? "" : "w-28 shrink-0"}`}>
            <Cover src={a.art} className="aspect-square w-full rounded-xl" />
            <p className="mt-1.5 truncate text-xs font-semibold">{a.title}</p>
            <p className="truncate text-[11px] text-white/50">{a.artist}</p>
          </button>
        ))}
      </div>
    </section>
  )
}
