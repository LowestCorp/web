"use client"

import { useEffect, useState } from "react"
import { ArrowDown, ArrowUp, Headphones, Sparkles, Trash2 } from "lucide-react"
import type { ActivityApi } from "@/lib/activity/use-activity"
import type { Track } from "@/lib/activity/types"
import { Cover, TrackRow } from "./parts"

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

function greeting() {
  const h = new Date().getHours()
  return h < 12 ? "Good morning" : h < 19 ? "Good afternoon" : "Good evening"
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-6">
      <h2 className="mb-2 px-1 text-lg font-semibold">{title}</h2>
      {children}
    </section>
  )
}

export function HomeView({ api }: { api: ActivityApi }) {
  const { state: s, user, channelName, control, enqueue } = api
  const { tracks, loading } = useTracks("/api/activity/picks")
  const on = s.autodj
  return (
    <div className="mx-auto max-w-5xl px-4 py-5 sm:px-6">
      <h1 className="text-2xl font-bold sm:text-3xl">{greeting()}, {user?.name ?? "friend"}</h1>

      <div className="mt-4 flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur sm:flex-row sm:items-center sm:p-5">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)]"><Sparkles className="h-6 w-6" /></div>
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-semibold">Auto-DJ</h3>
          <p className="text-sm text-white/70">Keeps the music going with songs that fit the vibe, so the queue never runs dry.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => { control("autodj", !on); control("automix", !on) }}
            className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-black transition hover:scale-105"
          >
            {on ? "Stop DJ" : "Start DJ"}
          </button>
          <span className="flex items-center gap-1.5 rounded-full bg-black/30 px-3 py-2 text-xs text-white/80">
            <Headphones className="h-3.5 w-3.5" />{channelName ?? "Voice channel"}
          </span>
        </div>
      </div>

      <Section title="Now playing">
        {s.current ? (
          <div className="flex items-center gap-4 rounded-2xl bg-white/5 p-3">
            <Cover src={s.current.artwork} className="h-28 w-28 rounded-xl shadow-2xl sm:h-40 sm:w-40" />
            <div className="min-w-0">
              <p className="truncate text-xl font-bold sm:text-2xl">{s.current.title}</p>
              <p className="truncate text-white/70">{s.current.artist}</p>
              {s.current.requestedBy && <p className="mt-2 text-xs text-white/50">Requested by {s.current.requestedBy}</p>}
            </div>
          </div>
        ) : (
          <p className="rounded-2xl bg-white/5 p-4 text-sm text-white/60">Nothing is playing. Pick something below.</p>
        )}
      </Section>

      <Section title="Quick picks">
        {loading && <p className="px-1 text-sm text-white/50">Loading…</p>}
        <div className="grid gap-x-4 sm:grid-cols-2">
          {tracks.slice(0, 12).map((t, i) => <TrackRow key={t.url ?? i} t={t} onClick={() => enqueue(t)} />)}
        </div>
      </Section>
    </div>
  )
}

const GENRES: [string, string][] = [["0", "Top"], ["132", "Pop"], ["116", "Hip-Hop"], ["152", "Rock"], ["113", "Dance"], ["165", "R&B"], ["85", "Alternative"], ["106", "Electro"], ["129", "Jazz"]]

export function BrowseView({ api }: { api: ActivityApi }) {
  const [genre, setGenre] = useState("0")
  const { tracks, loading } = useTracks(`/api/activity/picks?genre=${genre}`)
  return (
    <div className="mx-auto max-w-5xl px-4 py-5 sm:px-6">
      <h1 className="text-2xl font-bold">Browse</h1>
      <div className="mt-3 flex flex-wrap gap-2">
        {GENRES.map(([id, name]) => (
          <button key={id} onClick={() => setGenre(id)}
            className={`rounded-full px-3 py-1.5 text-sm transition ${genre === id ? "bg-white text-black" : "bg-white/10 hover:bg-white/20"}`}>{name}</button>
        ))}
      </div>
      {loading && <p className="mt-4 text-sm text-white/50">Loading…</p>}
      <div className="mt-4 grid gap-x-4 sm:grid-cols-2">
        {tracks.map((t, i) => <TrackRow key={t.url ?? i} t={t} onClick={() => api.enqueue(t)} />)}
      </div>
    </div>
  )
}

export function LibraryView({ api }: { api: ActivityApi }) {
  const { state: s, control } = api
  const iconBtn = "flex h-7 w-7 items-center justify-center rounded-full text-white/70 hover:bg-white/15 disabled:opacity-30"
  return (
    <div className="mx-auto max-w-3xl px-4 py-5 sm:px-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Queue</h1>
        {(s.queue.length > 0 || s.current) && (
          <button onClick={() => control("stop")} className="rounded-full bg-white/10 px-3 py-1.5 text-sm hover:bg-white/20">Clear &amp; stop</button>
        )}
      </div>
      {s.current && (
        <Section title="Now playing"><TrackRow t={s.current} /></Section>
      )}
      <Section title={`Up next (${s.queue.length})`}>
        {s.queue.length === 0 && <p className="px-1 text-sm text-white/50">The queue is empty.</p>}
        {s.queue.map((t, i) => (
          <TrackRow key={`${t.url ?? t.title}-${i}`} t={t} right={
            <div className="flex items-center">
              <button aria-label="Move up" disabled={i === 0} className={iconBtn} onClick={() => control("move", { from: i, to: i - 1 })}><ArrowUp className="h-4 w-4" /></button>
              <button aria-label="Move down" disabled={i === s.queue.length - 1} className={iconBtn} onClick={() => control("move", { from: i, to: i + 1 })}><ArrowDown className="h-4 w-4" /></button>
              <button aria-label="Remove" className={iconBtn} onClick={() => control("remove", i)}><Trash2 className="h-4 w-4" /></button>
            </div>
          } />
        ))}
      </Section>
    </div>
  )
}

export function SearchView({ api, q, setQ }: { api: ActivityApi; q: string; setQ: (v: string) => void }) {
  const [debounced, setDebounced] = useState(q)
  useEffect(() => { const t = setTimeout(() => setDebounced(q.trim()), 350); return () => clearTimeout(t) }, [q])
  const { tracks, loading } = useTracks(debounced.length >= 2 ? `/api/activity/search?q=${encodeURIComponent(debounced)}` : null)
  return (
    <div className="mx-auto max-w-3xl px-4 py-5 sm:px-6">
      <input
        autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search songs or artists"
        className="w-full rounded-full bg-white/10 px-5 py-3 text-sm outline-none placeholder:text-white/40 focus:bg-white/15"
      />
      {loading && <p className="mt-4 text-sm text-white/50">Searching…</p>}
      {!loading && debounced.length >= 2 && tracks.length === 0 && <p className="mt-4 text-sm text-white/50">No results.</p>}
      <div className="mt-3">{tracks.map((t, i) => <TrackRow key={t.url ?? i} t={t} onClick={() => api.enqueue(t)} />)}</div>
    </div>
  )
}

export function LyricsPanel({ api, onClose }: { api: ActivityApi; onClose: () => void }) {
  const cur = api.state.current
  const [text, setText] = useState<string | null | undefined>(undefined)
  const title = cur?.title, artist = cur?.artist
  useEffect(() => {
    if (!title) { setText(null); return }
    let dead = false
    setText(undefined)
    fetch(`/api/activity/lyrics?title=${encodeURIComponent(title)}&artist=${encodeURIComponent(artist ?? "")}`)
      .then((r) => r.json()).then((j) => !dead && setText(j.lyrics ?? null)).catch(() => !dead && setText(null))
    return () => { dead = true }
  }, [title, artist])
  return (
    <div className="absolute inset-0 z-20 flex flex-col bg-black/70 backdrop-blur-xl">
      <div className="flex items-center justify-between px-5 py-3">
        <div className="min-w-0"><p className="truncate font-semibold">{title ?? "Lyrics"}</p><p className="truncate text-xs text-white/60">{artist}</p></div>
        <button onClick={onClose} className="rounded-full bg-white/10 px-3 py-1.5 text-sm hover:bg-white/20">Close</button>
      </div>
      <div className="flex-1 overflow-y-auto px-5 pb-6 text-center text-lg leading-relaxed">
        {text === undefined ? <p className="text-white/50">Loading…</p> : text ? <p className="whitespace-pre-line">{text}</p> : <p className="text-white/50">No lyrics found.</p>}
      </div>
    </div>
  )
}
