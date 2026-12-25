"use client"

import { useEffect, useState, useRef } from "react"
import { ArrowDown, ArrowUp, Headphones, ListStart, Lock, Play, Sparkles, Trash2 } from "lucide-react"
import type { ActivityApi } from "@/lib/activity/use-activity"
import type { Track } from "@/lib/activity/types"
import { Cover, TrackRow } from "./parts"
import { useMessages } from "@/components/site/locale"
import { activityMessages, type ActivityKey } from "@/lib/i18n/areas/activity"

function useTracks(url: string | null) {
  const [tracks, setTracks] = useState<Track[]>([])
  const [loading, setLoading] = useState(!!url)
  useEffect(() => {
    if (!url) { setTracks([]); setLoading(false); return }
    let dead = false
    setLoading(true)
    const t = setTimeout(() => {
      fetch(url).then((r) => r.json()).then((j) => !dead && setTracks(j.tracks ?? [])).catch(() => !dead && setTracks([])).finally(() => !dead && setLoading(false))
    }, 0)
    return () => { dead = true; clearTimeout(t) }
  }, [url])
  return { tracks, loading }
}

function greeting(): ActivityKey {
  const h = new Date().getHours()
  return h < 12 ? "home.morning" : h < 19 ? "home.afternoon" : "home.evening"
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-6">
      <h2 className="mb-2 px-1 text-lg font-semibold">{title}</h2>
      {children}
    </section>
  )
}

const iconBtn = "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white/70 hover:bg-white/15 disabled:opacity-30"

/** Canción que se puede pedir: tocarla la añade al final; el botón la pone la siguiente. */
function PickRow({ api, track, note }: { api: ActivityApi; track: Track; note?: string }) {
  const t = useMessages(activityMessages)
  return (
    <TrackRow t={track} note={note} onClick={() => api.enqueue(track)} right={
      <button aria-label={t("queue.playNext")} title={t("queue.playNext")} className={iconBtn}
        onClick={(e) => { e.stopPropagation(); api.enqueue(track, "next") }}>
        <ListStart className="h-4 w-4" />
      </button>
    } />
  )
}

function UpNext({ api, limit }: { api: ActivityApi; limit?: number }) {
  const { state: s, control } = api
  const t = useMessages(activityMessages)
  const shown = limit ? s.queue.slice(0, limit) : s.queue
  if (s.elsewhere) return <p className="px-1 text-sm text-white/60">{t("queue.elsewhere")}</p>
  return (
    <div>
      {shown.map((track, i) => {
        const key = track.url || track.title
        return (
          <TrackRow key={`${key}-${i}`} t={track} note={track.requestedBy ? t("home.requestedBy", { name: track.requestedBy }) : undefined} right={s.inCall && (
            <div className="flex items-center">
              <button aria-label={t("queue.playNow")} title={t("queue.playNow")} className={iconBtn} onClick={() => control("playnow", i, key)}><Play className="h-4 w-4" /></button>
              {!limit && <>
                <button aria-label={t("queue.moveUp")} title={t("queue.moveUp")} disabled={i === 0} className={iconBtn} onClick={() => control("move", { from: i, to: i - 1 }, key)}><ArrowUp className="h-4 w-4" /></button>
                <button aria-label={t("queue.moveDown")} title={t("queue.moveDown")} disabled={i === s.queue.length - 1} className={iconBtn} onClick={() => control("move", { from: i, to: i + 1 }, key)}><ArrowDown className="h-4 w-4" /></button>
                <button aria-label={t("queue.remove")} title={t("queue.remove")} className={iconBtn} onClick={() => control("remove", i, key)}><Trash2 className="h-4 w-4" /></button>
              </>}
            </div>
          )} />
        )
      })}
      {s.queue.length === 0 && (s.autoNext && s.current ? (
        <div className="rounded-2xl border border-dashed border-white/15 p-1">
          <p className="flex items-center gap-1.5 px-2 pt-1 text-xs font-medium text-white/60"><Sparkles className="h-3.5 w-3.5" />{t("queue.autoNext")}</p>
          {s.upcoming ? <TrackRow t={s.upcoming} /> : <p className="p-2 text-sm text-white/50">{t("queue.autoPending")}</p>}
        </div>
      ) : <p className="px-1 text-sm text-white/50">{t("queue.empty")}</p>)}
    </div>
  )
}

function ForYou({ api }: { api: ActivityApi }) {
  const { feed } = api
  const t = useMessages(activityMessages)
  const popular = feed?.basis === "popular"
  return (
    <Section title={t(popular ? "home.popular" : "home.forYou")}>
      {feed && <p className="mb-2 px-1 text-xs text-white/50">{t(`basis.${feed.basis}`)}</p>}
      {!feed && <p className="px-1 text-sm text-white/50">{t("common.loading")}</p>}
      {feed && feed.tracks.length === 0 && <p className="px-1 text-sm text-white/50">{t("home.noPicks")}</p>}
      <div className="grid gap-x-4 sm:grid-cols-2">
        {feed?.tracks.map((track, i) => <PickRow key={track.url ?? i} api={api} track={track} note={track.because ? t("home.because", { name: track.because }) : undefined} />)}
      </div>
    </Section>
  )
}

function Recent({ api, limit }: { api: ActivityApi; limit: number }) {
  const t = useMessages(activityMessages)
  const recent = api.feed?.recent ?? []
  if (!recent.length) return null
  return (
    <Section title={t("home.recent")}>
      <div className="mb-2 flex items-center justify-between gap-2 px-1 text-xs text-white/50">
        <span className="flex items-center gap-1"><Lock className="h-3 w-3" />{t("home.private")}</span>
        <button className="underline hover:text-white" onClick={api.clearHistory}>{t("home.clearHistory")}</button>
      </div>
      <div className="grid gap-x-4 sm:grid-cols-2">
        {recent.slice(0, limit).map((track, i) => <PickRow key={track.url ?? i} api={api} track={track} />)}
      </div>
    </Section>
  )
}

export function HomeView({ api }: { api: ActivityApi }) {
  const { state: s, user, channelName, control, mode } = api
  const t = useMessages(activityMessages)
  const on = s.autodj
  return (
    <div className="mx-auto max-w-5xl px-4 py-5 sm:px-6">
      <h1 className="text-2xl font-bold sm:text-3xl">{t(greeting())}, {mode === "demo" ? t("home.friend") : (user?.name ?? t("home.friend"))}</h1>

      <div className="grid gap-x-6 lg:grid-cols-2">
        <Section title={t("home.nowPlaying")}>
          {s.current ? (
            <div className="flex items-center gap-4 rounded-2xl bg-white/5 p-3">
              <Cover src={s.current.artwork} className="h-28 w-28 rounded-xl shadow-2xl sm:h-36 sm:w-36" />
              <div className="min-w-0">
                <p className="line-clamp-2 text-xl font-bold sm:text-2xl">{s.current.title}</p>
                <p className="truncate text-white/70">{s.current.artist}</p>
                {s.current.requestedBy && <p className="mt-2 text-xs text-white/50">{t("home.requestedBy", { name: s.current.requestedBy })}</p>}
              </div>
            </div>
          ) : (
            <p className="rounded-2xl bg-white/5 p-4 text-sm text-white/60">{t(s.elsewhere ? "queue.elsewhere" : "home.nothing")}</p>
          )}
        </Section>

        {(s.current || s.queue.length > 0) && (
          <Section title={t("queue.upNext", { count: s.queue.length })}>
            <UpNext api={api} limit={3} />
          </Section>
        )}
      </div>

      <div className="mt-4 flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur sm:flex-row sm:items-center sm:p-5">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)]"><Sparkles className="h-6 w-6" /></div>
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-semibold">Auto-DJ</h3>
          <p className="text-sm text-white/70">{t("home.djText")}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => { control("autodj", !on); control("automix", !on) }}
            className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-black transition hover:scale-105"
          >
            {on ? t("home.stopDj") : t("home.startDj")}
          </button>
          <span className="flex items-center gap-1.5 rounded-full bg-black/30 px-3 py-2 text-xs text-white/80">
            <Headphones className="h-3.5 w-3.5" />{mode === "demo" ? t("home.demoVoice") : (channelName ?? t("home.voiceChannel"))}
          </span>
        </div>
      </div>

      <ForYou api={api} />
      <Recent api={api} limit={6} />
    </div>
  )
}

const GENRES: [string, string][] = [["0", "Top"], ["132", "Pop"], ["116", "Hip-Hop"], ["152", "Rock"], ["113", "Dance"], ["165", "R&B"], ["85", "Alternative"], ["106", "Electro"], ["129", "Jazz"]]

export function BrowseView({ api }: { api: ActivityApi }) {
  const [genre, setGenre] = useState("0")
  const t = useMessages(activityMessages)
  const genreName = (name: string) => name === "Top" ? t("genre.top") : name === "Alternative" ? t("genre.alternative") : name === "Electro" ? t("genre.electro") : name
  const { tracks, loading } = useTracks(`/api/activity/picks?genre=${genre}`)
  return (
    <div className="mx-auto max-w-5xl px-4 py-5 sm:px-6">
      <h1 className="text-2xl font-bold">{t("tab.browse")}</h1>
      <div className="mt-3 flex flex-wrap gap-2">
        {GENRES.map(([id, name]) => (
          <button key={id} onClick={() => setGenre(id)}
            className={`rounded-full px-3 py-1.5 text-sm transition ${genre === id ? "bg-white text-black" : "bg-white/10 hover:bg-white/20"}`}>{genreName(name)}</button>
        ))}
      </div>
      {loading && <p className="mt-4 text-sm text-white/50">{t("common.loading")}</p>}
      <div className="mt-4 grid gap-x-4 sm:grid-cols-2">
        {tracks.map((track, i) => <PickRow key={track.url ?? i} api={api} track={track} />)}
      </div>
    </div>
  )
}

export function LibraryView({ api }: { api: ActivityApi }) {
  const { state: s, control } = api
  const t = useMessages(activityMessages)
  return (
    <div className="mx-auto max-w-3xl px-4 py-5 sm:px-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t("queue.title")}</h1>
        {s.inCall && (s.queue.length > 0 || s.current) && (
          <button onClick={() => control("stop")} className="rounded-full bg-white/10 px-3 py-1.5 text-sm hover:bg-white/20">{t("queue.clear")}</button>
        )}
      </div>
      {s.current && (
        <Section title={t("home.nowPlaying")}><TrackRow t={s.current} /></Section>
      )}
      <Section title={t("queue.upNext", { count: s.queue.length })}>
        <UpNext api={api} />
      </Section>
      <Recent api={api} limit={20} />
    </div>
  )
}

export function SearchView({ api, q, setQ }: { api: ActivityApi; q: string; setQ: (v: string) => void }) {
  const t = useMessages(activityMessages)
  const [debounced, setDebounced] = useState(q)
  useEffect(() => { const t = setTimeout(() => setDebounced(q.trim()), 350); return () => clearTimeout(t) }, [q])
  // Un enlace (Deezer, Spotify, SoundCloud, YouTube) lo resuelve el bot, no la búsqueda.
  const link = /^https?:\/\/\S+$/i.test(q.trim())
  const term = !link && debounced.length >= 2 ? debounced : null
  const { tracks, loading } = useTracks(term ? `/api/activity/search?q=${encodeURIComponent(term)}` : null)
  return (
    <div className="mx-auto max-w-3xl px-4 py-5 sm:px-6">
      <form onSubmit={(e) => { e.preventDefault(); if (link) { api.enqueue(q.trim()); setQ("") } }}>
        <input
          autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("search.placeholder")}
          className="w-full rounded-full bg-white/10 px-5 py-3 text-base outline-none placeholder:text-white/40 focus:bg-white/15 sm:text-sm"
        />
        {link && <button className="mt-3 rounded-full bg-white px-4 py-2 text-sm font-semibold text-black">{t("search.addLink")}</button>}
      </form>
      {loading && <p className="mt-4 text-sm text-white/50">{t("search.searching")}</p>}
      {!loading && term && tracks.length === 0 && <p className="mt-4 text-sm text-white/50">{t("search.noResults")}</p>}
      <div className="mt-3">{tracks.map((track, i) => <PickRow key={track.url ?? i} api={api} track={track} />)}</div>
      {!q && <Recent api={api} limit={10} />}
    </div>
  )
}

export function LyricsPanel({ api, onClose }: { api: ActivityApi; onClose: () => void }) {
  const t = useMessages(activityMessages)
  const cur = api.state.current
  const [text, setText] = useState<string | null | undefined>(undefined)
  const [lines, setLines] = useState<{ at: number; text: string }[] | null>(null)
  const title = cur?.title, artist = cur?.artist, length = cur?.length ?? 0
  useEffect(() => {
    setLines(null)
    if (!title) { setText(null); return }
    let dead = false
    setText(undefined)
    fetch(`/api/activity/lyrics?title=${encodeURIComponent(title)}&artist=${encodeURIComponent(artist ?? "")}&length=${length}`)
      .then((r) => r.json())
      .then((j) => { if (dead) return; setText(j.lyrics ?? null); setLines(j.lines?.length ? j.lines : null) })
      .catch(() => !dead && setText(null))
    return () => { dead = true }
  }, [title, artist, length])

  // Line being sung; it is kept in the middle of the panel.
  const active = lines ? lines.findLastIndex((l) => l.at <= api.position + 300) : -1
  const activeRef = useRef<HTMLParagraphElement>(null)
  useEffect(() => { activeRef.current?.scrollIntoView({ block: "center", behavior: "smooth" }) }, [active, lines])
  return (
    <div className="absolute inset-0 z-20 flex flex-col bg-black/70 backdrop-blur-xl">
      <div className="flex items-center justify-between px-5 py-3">
        <div className="min-w-0"><p className="truncate font-semibold">{title ?? t("lyrics.title")}</p><p className="truncate text-xs text-white/60">{artist}</p></div>
        <button onClick={onClose} className="rounded-full bg-white/10 px-3 py-1.5 text-sm hover:bg-white/20">{t("lyrics.close")}</button>
      </div>
      <div className="flex-1 overflow-y-auto px-5 pb-6 text-center text-lg leading-relaxed">
        {lines ? (
          <div className="py-[30vh]">
            {lines.map((l, i) => (
              <p key={i} ref={i === active ? activeRef : undefined} className={`py-1 transition-colors ${i === active ? "text-2xl font-semibold text-white" : "text-white/35"}`}>{l.text || "\u266a"}</p>
            ))}
          </div>
        ) : text === undefined ? <p className="text-white/50">{t("common.loading")}</p> : text ? <p className="whitespace-pre-line">{text}</p> : <p className="text-white/50">{t("lyrics.none")}</p>}
      </div>
    </div>
  )
}
