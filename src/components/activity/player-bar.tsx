"use client"

import { useState } from "react"
import { Heart, ListMusic, Mic2, Plus, SlidersHorizontal, Pause, Play, Repeat, Repeat1, Shuffle, SkipBack, SkipForward, Volume1, Volume2, VolumeX } from "lucide-react"
import type { ActivityApi } from "@/lib/activity/use-activity"
import { fmtTime } from "@/lib/activity/state"
import { Cover, TrackRow } from "./parts"
import { useMessages } from "@/components/site/locale"
import { activityMessages } from "@/lib/i18n/areas/activity"
import { hubMessages } from "@/lib/i18n/areas/activity-hub"
import { useUi } from "./browse"

interface Props { api: ActivityApi; onLyrics: () => void; onQueue: () => void; onFilters: () => void; onSave: () => void }

function Btn({ on, children, label, ...p }: { on?: boolean; label: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button aria-label={label} title={label} {...p}
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition hover:bg-white/10 active:scale-90 ${on ? "bg-white/15 text-[var(--accent)] brightness-150" : "text-white/80"} ${p.className ?? ""}`}>
      {children}
    </button>
  )
}

/** Bar heights derived from the song name: a look, not an audio analysis. */
function wave(seed: string) {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619)
  return Array.from({ length: 72 }, () => {
    h = Math.imul(h ^ (h >>> 13), 1540483477)
    return 20 + ((h >>> 0) % 80)
  })
}

export function Waveform({ seed, done = 0, className = "" }: { seed: string; done?: number; className?: string }) {
  return (
    <span aria-hidden className={`pointer-events-none flex items-center gap-px ${className}`}>
      {wave(seed).map((h, i) => <span key={i} className={`flex-1 rounded-full transition-colors ${(i + 0.5) / 72 <= done ? "bg-white" : "bg-white/25"}`} style={{ height: `${seed ? h : 12}%` }} />)}
    </span>
  )
}

function Seek({ api, stacked }: { api: ActivityApi; stacked?: boolean }) {
  const t = useMessages(activityMessages)
  const [drag, setDrag] = useState<number | null>(null)
  const cur = api.state.current
  const shown = drag ?? api.position
  const len = cur?.length ?? 0
  const release = (e: React.SyntheticEvent<HTMLInputElement>) => {
    if (drag != null) api.control("seek", Number(e.currentTarget.value))
    setDrag(null)
  }
  const bar = (
    <span className="relative flex h-8 w-full min-w-0 flex-1">
      <Waveform seed={cur ? `${cur.title}${cur.artist}` : ""} done={len ? shown / len : 0} className="h-full w-full" />
      <input type="range" min={0} max={Math.max(len, 1)} step={1000} value={Math.min(shown, Math.max(len, 1))} disabled={!cur} aria-label={t("player.progress")}
        onChange={(e) => setDrag(Number(e.target.value))} onPointerUp={release} onKeyUp={release}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0 focus-visible:opacity-60" />
    </span>
  )
  const left = `-${fmtTime(Math.max(0, len - shown))}`
  if (stacked) return <div>{bar}<div className="flex justify-between text-[11px] tabular-nums text-white/60"><span>{fmtTime(shown)}</span><span>{left}</span></div></div>
  return <div className="flex w-full items-center gap-2 text-[11px] tabular-nums text-white/60"><span className="w-9 text-right">{fmtTime(shown)}</span>{bar}<span className="w-10">{left}</span></div>
}

function Transport({ api, full }: { api: ActivityApi; full?: boolean }) {
  const t = useMessages(activityMessages)
  const { state: s, control } = api
  return (
    <div className="flex items-center justify-center gap-1">
      {full && <Btn label={t("player.shuffle")} on={s.shuffle} onClick={() => control("shuffle")}><Shuffle className="h-4 w-4" /></Btn>}
      <Btn label={t("player.previous")} onClick={() => control("previous")}><SkipBack className="h-4 w-4 fill-current" /></Btn>
      <button aria-label={s.paused ? t("player.play") : t("player.pause")} onClick={() => control(s.paused ? "resume" : "pause")}
        className={`flex h-10 items-center justify-center rounded-full bg-white/15 transition hover:bg-white/25 active:scale-95 ${full ? "w-20" : "w-10"}`}>
        {s.paused || !s.current ? <Play className="h-5 w-5 fill-current" /> : <Pause className="h-5 w-5 fill-current" />}
      </button>
      <Btn label={t("player.next")} onClick={() => control("skip")}><SkipForward className="h-4 w-4 fill-current" /></Btn>
      {full && <Btn label={t("player.repeat")} on={s.loop !== "off"} onClick={() => control("loop")}>{s.loop === "track" ? <Repeat1 className="h-4 w-4" /> : <Repeat className="h-4 w-4" />}</Btn>}
    </div>
  )
}

function Volume({ api, className }: { api: ActivityApi; className: string }) {
  const t = useMessages(activityMessages)
  const v = api.state.volume
  const Icon = v === 0 ? VolumeX : v < 50 ? Volume1 : Volume2
  return (
    <div className={`items-center gap-2 ${className}`}>
      <Icon className="h-4 w-4 shrink-0 text-white/70" />
      <input type="range" min={0} max={100} value={v} aria-label={t("player.volume")} onChange={(e) => api.control("volume", Number(e.target.value))} className="h-1 min-w-0 flex-1 cursor-pointer accent-white" />
    </div>
  )
}

function Heartbtn({ api }: { api: ActivityApi }) {
  const hub = useMessages(hubMessages)
  const cur = api.state.current
  if (!cur || api.mode !== "discord") return null
  const on = api.isLiked(cur)
  return <Btn label={hub(on ? "like.remove" : "like.add")} on={on} onClick={() => api.like(cur, !on)}><Heart className={`h-4 w-4 ${on ? "fill-current" : ""}`} /></Btn>
}

/** Desktop bottom bar. */
export function PlayerBar({ api, onLyrics, onQueue, onFilters, onSave }: Props) {
  const t = useMessages(activityMessages)
  const hub = useMessages(hubMessages)
  const cur = api.state.current
  return (
    <div className="lw-in mx-3 mb-3 flex items-center gap-3 rounded-2xl border border-white/10 bg-black/45 px-3 py-2 backdrop-blur-xl">
      <div className="flex w-56 min-w-0 items-center gap-3">
        <Cover src={cur?.artwork} className="h-11 w-11 shrink-0 rounded-lg" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{cur?.title ?? t("player.nothing")}</p>
          <p className="truncate text-xs text-white/60">{cur?.artist}</p>
        </div>
        <Heartbtn api={api} />
      </div>
      <Transport api={api} />
      <div className="min-w-0 flex-1"><Seek api={api} /></div>
      <Volume api={api} className="hidden w-28 lg:flex" />
      {cur && api.mode === "discord" && <Btn label={hub("lib.saveTo")} onClick={onSave}><Plus className="h-4 w-4" /></Btn>}
      <Btn label={hub("fx.title")} on={Boolean(api.state.tune) || (api.state.effect ?? "off") !== "off"} onClick={onFilters}><SlidersHorizontal className="h-4 w-4" /></Btn>
      <Btn label={t("player.lyrics")} onClick={onLyrics}><Mic2 className="h-4 w-4" /></Btn>
      <Btn label={t("player.queue")} onClick={onQueue}><ListMusic className="h-4 w-4" /></Btn>
    </div>
  )
}

/** Phone bar pinned at the bottom; tapping the song opens the full controls. */
export function MiniPlayer({ api, onOpen }: Props & { onOpen: () => void }) {
  const t = useMessages(activityMessages)
  const { state: s, control, position } = api
  const cur = s.current
  return (
    <div className="lw-in mx-2 mb-[calc(0.5rem+var(--discord-safe-area-inset-bottom,env(safe-area-inset-bottom,0px)))] overflow-hidden rounded-2xl border border-white/10 bg-black/55 backdrop-blur-xl">
      <div className="flex items-center gap-2 p-2">
        <button onClick={onOpen} className="flex min-w-0 flex-1 items-center gap-2 text-left">
          <Cover src={cur?.artwork} className="h-10 w-10 shrink-0 rounded-lg" />
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold">{cur?.title}</span>
            <span className="block truncate text-xs text-white/60">{cur?.artist}</span>
          </span>
        </button>
        <Btn label={s.paused ? t("player.play") : t("player.pause")} onClick={() => control(s.paused ? "resume" : "pause")} className="bg-white/15">
          {s.paused ? <Play className="h-5 w-5 fill-current" /> : <Pause className="h-5 w-5 fill-current" />}
        </Btn>
        <Btn label={t("player.next")} onClick={() => control("skip")}><SkipForward className="h-5 w-5 fill-current" /></Btn>
      </div>
      <div className="mx-3 h-0.5 bg-white/15"><div className="h-full bg-white" style={{ width: `${cur?.length ? Math.min(100, (position / cur.length) * 100) : 0}%` }} /></div>
    </div>
  )
}

/** Left column next to lyrics, queue and library (and the phone sheet). */
export function NowPanel({ api, onLyrics, onQueue, onFilters, onSave }: Props) {
  const t = useMessages(activityMessages)
  const hub = useMessages(hubMessages)
  const { addSong } = useUi()
  const cur = api.state.current
  return (
    <div className="mx-auto flex max-w-xs flex-col gap-3">
      <Cover key={cur?.artwork ?? ""} src={cur?.artwork} className="lw-pop aspect-square w-full rounded-2xl shadow-2xl" />
      <div className="flex items-center gap-1">
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{cur?.title ?? t("player.nothing")}</p>
          <p className="truncate text-sm text-white/60">{cur?.artist ?? t("player.pickSong")}</p>
          {cur?.requestedBy && <p className="truncate text-[11px] text-white/40">{t("home.requestedBy", { name: cur.requestedBy })}</p>}
        </div>
        <Heartbtn api={api} />
      </div>
      <Seek api={api} stacked />
      <Transport api={api} full />
      <Volume api={api} className="flex" />
      <div className="flex justify-center gap-1">
        {cur && api.mode === "discord" && <Btn label={hub("lib.saveTo")} onClick={onSave}><Plus className="h-4 w-4" /></Btn>}
        <Btn label={hub("fx.title")} on={Boolean(api.state.tune) || (api.state.effect ?? "off") !== "off"} onClick={onFilters}><SlidersHorizontal className="h-4 w-4" /></Btn>
        <Btn label={t("player.lyrics")} onClick={onLyrics}><Mic2 className="h-4 w-4" /></Btn>
        <Btn label={t("player.queue")} onClick={onQueue}><ListMusic className="h-4 w-4" /></Btn>
      </div>
      <div className="rounded-xl bg-white/5 p-1">
        {api.state.queue.slice(0, 2).map((track, i) => <TrackRow key={`${track.title}-${i}`} t={track} onClick={onQueue} />)}
        <button onClick={addSong} className="flex w-full items-center gap-2 rounded-lg p-2 text-sm text-white/70 hover:bg-white/10"><Plus className="h-4 w-4" />{hub("queue.add")}</button>
      </div>
    </div>
  )
}
