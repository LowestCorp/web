"use client"

import { useEffect, useState, useRef } from "react"
import { Headphones, ListPlus, Lock, LogOut, Play, Settings, Sparkles, Square, Trash2 } from "lucide-react"
import type { ActivityApi } from "@/lib/activity/use-activity"
import type { Track } from "@/lib/activity/types"
import { Shelves, TrackMenu, addMany, useUi } from "./browse"
import { Cover, TrackRow, chip, iconBtn } from "./parts"
import { hubMessages } from "@/lib/i18n/areas/activity-hub"
import { useMessages } from "@/components/site/locale"
import { activityMessages, type ActivityKey } from "@/lib/i18n/areas/activity"

export function useTracks(url: string | null) {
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

export function PickRow({ api, track, note }: { api: ActivityApi; track: Track; note?: string }) {
  return <TrackRow t={track} note={note} onClick={() => api.enqueue(track)} right={<TrackMenu api={api} track={track} />} />
}

function NothingNext() {
  const t = useMessages(hubMessages)
  const { addSong } = useUi()
  return (
    <div className="lw-in flex min-h-[18rem] flex-col items-center justify-center text-center">
      <p className="text-3xl font-bold">{t("queue.nothing")}</p>
      <p className="mt-1 text-sm text-white/60">{t("queue.nothingText")}</p>
      <button onClick={addSong} className="mt-4 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold hover:bg-white/25">{t("queue.add")}</button>
    </div>
  )
}

function UpNext({ api }: { api: ActivityApi }) {
  const { state: s, control } = api
  const t = useMessages(activityMessages)
  const hub = useMessages(hubMessages)
  const [drag, setDrag] = useState<number | null>(null)
  if (s.elsewhere) return <p className="px-1 text-sm text-white/60">{t("queue.elsewhere")}</p>
  return (
    <div>
      {s.queue.map((track, i) => {
        const key = track.url || track.title
        return (
          <div key={`${key}-${i}`} draggable={s.inCall} title={s.inCall ? hub("queue.drag", { title: track.title }) : undefined}
            onDragStart={() => setDrag(i)} onDragOver={(e) => e.preventDefault()} onDragEnd={() => setDrag(null)}
            onDrop={() => {
              if (drag !== null && drag !== i) { const from = s.queue[drag]; control("move", { from: drag, to: i }, from?.url || from?.title) }
              setDrag(null)
            }}
            className={drag === i ? "opacity-40" : ""}>
            <TrackRow t={track} right={s.inCall && (
              <div className="flex items-center">
                {track.requestedBy && <span className="hidden max-w-24 truncate pr-2 text-xs text-white/50 sm:block">{track.requestedBy}</span>}
                <button aria-label={t("queue.playNow")} title={t("queue.playNow")} className={iconBtn} onClick={() => control("playnow", i, key)}><Play className="h-4 w-4" /></button>
                <TrackMenu api={api} track={track} queued={i} />
              </div>
            )} />
          </div>
        )
      })}
      {s.queue.length === 0 && (s.autoNext && s.current ? (
        <div className="rounded-2xl border border-dashed border-white/15 p-1">
          <p className="flex items-center gap-1.5 px-2 pt-1 text-xs font-medium text-white/60"><Sparkles className="h-3.5 w-3.5" />{t("queue.autoNext")}</p>
          {s.upcoming ? <TrackRow t={s.upcoming} /> : <p className="p-2 text-sm text-white/50">{t("queue.autoPending")}</p>}
        </div>
      ) : <NothingNext />)}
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

interface HomeData { jumpBack: Track[]; lastSession: Track[]; call: Track[]; listeners: { name: string; avatar: string | null }[] }

/** Jump back in, the last session and what people here queued. */
function Hub({ api, data: initial }: { api: ActivityApi; data: HomeData | null }) {
  const t = useMessages(hubMessages)
  const base = useMessages(activityMessages)
  const [forgot, setForgot] = useState(false)
  if (!initial) return <Recent api={api} limit={6} />
  const data = forgot ? { ...initial, jumpBack: [] } : initial
  const forget = () => { api.clearHistory(); setForgot(true) }
  const groups = [["home.jumpBack", data.jumpBack], ["home.lastSession", data.lastSession], ["home.call", data.call]] as const
  return (
    <>
      {groups.map(([key, tracks]) => tracks.length > 0 && (
        <Section key={key} title={t(key)}>
          {key === "home.lastSession" && (
            <button className={`mb-2 ${chip(false)}`} onClick={() => addMany(api, tracks)}>{t("home.addAll")}</button>
          )}
          {key === "home.jumpBack" && (
            <div className="mb-2 flex items-center justify-between gap-2 px-1 text-xs text-white/50">
              <span className="flex items-center gap-1"><Lock className="h-3 w-3" />{base("home.private")}</span>
              <button className="underline hover:text-white" onClick={forget}>{base("home.clearHistory")}</button>
            </div>
          )}
          <div className="flex gap-2 overflow-x-auto pb-2">
            {tracks.map((track, i) => (
              <button key={`${track.title}-${i}`} onClick={() => api.enqueue(track)} className="w-28 shrink-0 rounded-xl p-1.5 text-left hover:bg-white/10">
                <Cover src={track.artwork} className="aspect-square w-full rounded-lg" />
                <p className="mt-1 truncate text-xs font-medium">{track.title}</p>
                <p className="truncate text-[11px] text-white/50">{track.artist}</p>
              </button>
            ))}
          </div>
        </Section>
      ))}
    </>
  )
}

export function HomeView({ api, onSettings }: { api: ActivityApi; onSettings: () => void }) {
  const { state: s, user, channelName, control, mode, load } = api
  const t = useMessages(activityMessages)
  const hub = useMessages(hubMessages)
  const [data, setData] = useState<HomeData | null>(null)
  useEffect(() => { load<HomeData>("home").then(setData) }, [load])
  const on = s.autodj
  const names = data?.listeners.map((l) => l.name) ?? []
  const list = names.slice(0, 3).join(", ") + (names.length > 3 ? ` +${names.length - 3}` : "")
  return (
    <div className="px-4 pb-6 pt-2 md:px-5">
      <div className="flex items-start justify-between">
        <div className="min-w-0">
          <h1 className="break-words text-2xl font-bold sm:text-3xl">{t(greeting())}, {mode === "demo" ? t("home.friend") : (user?.name ?? t("home.friend"))}</h1>
          {!api.voice && <p className="mt-2 text-[15px] text-white/75">{hub("join.text")}</p>}
          {data && names.length > 0 && (
            <p className="mt-1 flex items-center gap-2 text-sm text-white/60">
              <span className="flex -space-x-1.5">{data.listeners.slice(0, 5).map((l, i) => <Cover key={i} src={l.avatar} className="h-6 w-6 rounded-full ring-2 ring-black/40" />)}</span>
              <span className="truncate">{hub(names.length > 1 ? "home.areListening" : "home.isListening", { names: list })}</span>
            </p>
          )}
        </div>
        <button aria-label={t("app.settings")} onClick={(e) => { e.stopPropagation(); onSettings() }} className="rounded-full bg-white/10 p-2 md:hidden"><Settings className="h-4 w-4" /></button>
      </div>

      <Shelves />
      <Hub api={api} data={data} />

      <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur sm:flex-row sm:items-center">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)]"><Sparkles className="h-6 w-6" /></div>
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-semibold">Auto-DJ</h3>
          <p className="text-sm text-white/70">{t("home.djText")}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button onClick={() => { control("autodj", !on); control("automix", !on) }} className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-black transition hover:scale-105">
            {on ? t("home.stopDj") : t("home.startDj")}
          </button>
          <span className="flex items-center gap-1.5 rounded-full bg-black/30 px-3 py-2 text-xs text-white/80">
            <Headphones className="h-3.5 w-3.5" />{mode === "demo" ? t("home.demoVoice") : (channelName ?? t("home.voiceChannel"))}
          </span>
        </div>
      </div>
      <ForYou api={api} />
    </div>
  )
}

export function QueueView({ api }: { api: ActivityApi }) {
  const { state: s, control } = api
  const hub = useMessages(hubMessages)
  const [name, setName] = useState<string | null>(null)
  const minutes = Math.round(s.queue.reduce((n, x) => n + (x.length || 0), 0) / 60000)
  const act = "flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold hover:bg-white/20 disabled:opacity-40"
  return (
    <div className="flex min-h-full flex-col px-3 py-3 md:px-4">
      <div className="flex flex-wrap items-center justify-between gap-2 px-2">
        <p className="text-sm text-white/60">{hub("queue.summary", { count: s.queue.length, minutes })}</p>
        {s.inCall && (
          <div className="flex gap-1.5">
            <button onClick={() => setName((v) => (v === null ? "" : null))} aria-label={hub("queue.save")} title={hub("queue.save")} className={act}><ListPlus className="h-3.5 w-3.5" /></button>
            <button onClick={() => control("halt")} disabled={!s.current} aria-label={hub("queue.halt")} title={hub("queue.halt")} className={act}><Square className="h-3.5 w-3.5" /></button>
            <button onClick={() => control("stop")} aria-label={hub("queue.leave")} title={hub("queue.leave")} className={act}><LogOut className="h-3.5 w-3.5" /></button>
            <button onClick={() => control("clear")} disabled={!s.queue.length} className={act}><Trash2 className="h-3.5 w-3.5" />{hub("queue.clear")}</button>
          </div>
        )}
      </div>
      {name !== null && (
        <form className="mt-3 flex gap-2" onSubmit={async (e) => {
          e.preventDefault()
          if (name.trim() && await api.act({ type: "pl.saveQueue", name })) { setName(null); api.reloadLibrary() }
        }}>
          <input autoFocus value={name} onChange={(e) => setName(e.target.value)} maxLength={32} placeholder={hub("lib.name")} className="w-full rounded-full bg-white/10 px-4 py-2 text-sm outline-none" />
          <button className={chip(true)}>{hub("lib.create")}</button>
        </form>
      )}
      <div className="mt-2 flex-1"><UpNext api={api} /></div>
    </div>
  )
}

export function LyricsView({ api }: { api: ActivityApi }) {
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

  const active = lines ? lines.findLastIndex((l) => l.at <= api.position + 300) : -1
  const activeRef = useRef<HTMLParagraphElement>(null)
  useEffect(() => { activeRef.current?.scrollIntoView({ block: "center", behavior: "smooth" }) }, [active, lines])
  return (
    <div className="flex h-full flex-col">
      <div className="px-5 py-3">
        <div className="min-w-0"><p className="truncate font-semibold">{title ?? t("lyrics.title")}</p><p className="truncate text-xs text-white/60">{artist}</p></div>
      </div>
      <div className="flex-1 overflow-y-auto px-5 pb-6 text-left text-xl font-semibold leading-relaxed md:px-8">
        {lines ? (
          <div className="py-[30vh]">
            {lines.map((l, i) => (
              <p key={i} ref={i === active ? activeRef : undefined} className={`origin-left py-2 text-2xl font-bold transition-all duration-300 md:text-3xl ${i === active ? "scale-105 text-white" : "text-white/30"}`}>{l.text || "\u266a"}</p>
            ))}
          </div>
        ) : text === undefined ? <p className="text-white/50">{t("common.loading")}</p> : text ? <p className="whitespace-pre-line">{text}</p> : <p className="text-white/50">{t("lyrics.none")}</p>}
      </div>
    </div>
  )
}
