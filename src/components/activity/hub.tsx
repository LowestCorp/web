"use client"

import { useEffect, useState } from "react"
import { ArrowDown, ArrowLeft, ArrowUp, Check, Minus, Music, Pause, PawPrint, Play, Plus, Settings, Sparkles } from "lucide-react"
import type { ActivityApi } from "@/lib/activity/use-activity"
import { useLocale, useMessages } from "@/components/site/locale"
import { hubMessages, type HubKey } from "@/lib/i18n/areas/activity-hub"
import { Cover, chip } from "./parts"
import { Logo } from "./brand"

export type Screen = "hub" | "music" | "wrapped" | "pets"

const THEMES = {
  dusk: { name: "Dusk", base: "#171028", tint: "#4c2a85" },
  orchid: { name: "Orchid", base: "#1d0c2b", tint: "#8b3fbf" },
  nebula: { name: "Nebula", base: "#0f0d2a", tint: "#3b3d9c" },
  midnight: { name: "Midnight", base: "#08070d", tint: "#241a3d" },
}
const SHAPES = ["wave", "ribbon", "rings", "hills", "crease", "bloom", "night", "ember"] as const
const COLORS = ["#7c5cbf", "#a855f7", "#5b5bd6", "#2f7f86", "#b45a3c", "#a93a68", "#3f7f55", "#5b5f66"]
const FONTS = {
  sans: "inherit", serif: "Georgia, 'Times New Roman', serif", mono: "ui-monospace, Consolas, monospace",
  rounded: "ui-rounded, 'Trebuchet MS', sans-serif", condensed: "'Arial Narrow', 'Roboto Condensed', sans-serif", display: "Impact, 'Arial Black', sans-serif",
}
type Widget = "music" | "wrapped" | "pets"
const ALL_WIDGETS: Widget[] = ["music", "wrapped", "pets"]

interface Prefs {
  theme: keyof typeof THEMES; shape: (typeof SHAPES)[number]; color: string; matchSong: boolean; artwork: boolean
  style: "solid" | "clear"; widgets: Widget[]; sizes: Partial<Record<Widget, "small" | "wide">>
  clockOn: boolean; hour12: boolean; zone: string; font: keyof typeof FONTS; sounds: boolean
}
const DEFAULTS: Prefs = {
  theme: "dusk", shape: "wave", color: "", matchSong: false, artwork: true, style: "solid", widgets: ALL_WIDGETS,
  sizes: { music: "wide", wrapped: "small", pets: "wide" }, clockOn: true, hour12: true, zone: "", font: "sans", sounds: false,
}
// Each theme is a ready-made shape and layout on top of its colours.
const PRESETS: Record<keyof typeof THEMES, Partial<Prefs>> = {
  dusk: { shape: "wave" }, orchid: { shape: "ribbon" }, nebula: { shape: "rings" }, midnight: { shape: "night" },
}
const KEY = "lowest.hub"

function saved(): Partial<Prefs> {
  try { return JSON.parse(localStorage.getItem(KEY) || "{}") } catch { return {} }
}

function click() {
  try {
    const audio = new AudioContext()
    const tone = audio.createOscillator()
    const volume = audio.createGain()
    tone.frequency.value = 520
    volume.gain.setValueAtTime(0.04, audio.currentTime)
    volume.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.09)
    tone.connect(volume).connect(audio.destination)
    tone.start()
    tone.stop(audio.currentTime + 0.1)
    tone.onended = () => audio.close()
  } catch {}
}

function background(shape: Prefs["shape"], base: string, tint: string) {
  const glow = `linear-gradient(180deg, ${tint}55, ${base})`
  switch (shape) {
    case "wave": return `radial-gradient(130% 45% at 30% 110%, ${tint}cc 0 40%, transparent 41%), radial-gradient(130% 50% at 80% 115%, ${tint}77 0 50%, transparent 51%), ${glow}`
    case "ribbon": return `repeating-linear-gradient(155deg, transparent 0 38px, ${tint}44 38px 60px), ${glow}`
    case "rings": return `repeating-radial-gradient(circle at 50% 120%, ${tint}66 0 26px, transparent 26px 64px), ${base}`
    case "hills": return `radial-gradient(60% 40% at 15% 105%, ${tint} 0 60%, transparent 61%), radial-gradient(70% 34% at 75% 108%, ${tint}99 0 60%, transparent 61%), ${glow}`
    case "crease": return `linear-gradient(120deg, transparent 0 45%, ${tint}66 45% 46%, ${tint}22 70%), ${base}`
    case "bloom": return `radial-gradient(circle at 50% 35%, ${tint}bb, transparent 60%), ${base}`
    case "night": return `radial-gradient(1px 1px at 20% 30%, #fff 50%, transparent 51%) 0 0/120px 90px, radial-gradient(1px 1px at 70% 60%, #cbb6ff 50%, transparent 51%) 0 0/170px 130px, ${glow}`
    case "ember": return `radial-gradient(90% 50% at 50% 100%, ${tint}, transparent 70%), ${base}`
  }
}

const look = (p: Prefs, song: string | null) => {
  const theme = THEMES[p.theme] ?? THEMES.dusk
  return background(p.shape, theme.base, (p.matchSong && song) || p.color || theme.tint)
}

function timeText(p: Prefs, locale: string, now: Date) {
  const format = { hour: "numeric", minute: "2-digit", hour12: p.hour12 } as const
  try { return now.toLocaleTimeString(locale, { ...format, timeZone: p.zone || undefined }) } catch { return now.toLocaleTimeString(locale, format) }
}

function useNow() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => { const timer = setInterval(() => setNow(new Date()), 5000); return () => clearInterval(timer) }, [])
  return now
}

/** Night scene with three eggs, drawn for lowest. */
function EggScene() {
  return (
    <svg aria-hidden viewBox="0 0 320 120" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full" shapeRendering="crispEdges">
      <rect width="320" height="120" fill="#1a1033" />
      <rect y="56" width="320" height="24" fill="#3a2160" /><rect y="80" width="320" height="16" fill="#6b3a8c" />
      {[[24, 18], [70, 36], [118, 12], [196, 28], [262, 14], [296, 44]].map(([x, y]) => <rect key={x} x={x} y={y} width="3" height="3" fill="#e9ddff" />)}
      <circle cx="232" cy="58" r="26" fill="#f4e6b8" /><circle cx="243" cy="50" r="24" fill="#3a2160" />
      <path d="M0 96 H40 V90 H96 V98 H170 V88 H240 V96 H320 V120 H0 Z" fill="#241a44" />
      {[[170, "#d8c4ff"], [214, "#ffd6a0"], [258, "#a9dcf0"]].map(([x, fill]) => (
        <g key={x as number} transform={`translate(${x}, 66)`}>
          <ellipse cx="14" cy="18" rx="13" ry="17" fill={fill as string} />
          <rect x="8" y="10" width="5" height="5" fill="#7c5cbf" /><rect x="16" y="20" width="6" height="6" fill="#7c5cbf" />
        </g>
      ))}
    </svg>
  )
}

interface HubData { canManage: boolean; pets: boolean; defaults: Partial<Prefs> }

export function HubView({ api, open }: { api: ActivityApi; open: (s: Screen) => void }) {
  const t = useMessages(hubMessages)
  const locale = useLocale()
  const now = useNow()
  const [data, setData] = useState<HubData | null>(null)
  const [own, setOwn] = useState<Partial<Prefs>>(saved)
  const [editing, setEditing] = useState(false)
  const [toast, setToast] = useState(false)
  const { load } = api
  useEffect(() => { load<HubData>("hub").then(setData) }, [load])
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(false), 3000)
    return () => clearTimeout(timer)
  }, [toast])
  // Own choices win over the server default.
  const prefs: Prefs = { ...DEFAULTS, ...data?.defaults, ...own }
  const change = (patch: Partial<Prefs>) => {
    const next = { ...own, ...patch }
    setOwn(next)
    try { localStorage.setItem(KEY, JSON.stringify(next)) } catch {}
    if (patch.sounds ?? prefs.sounds) click()
  }
  const reset = () => {
    setOwn({})
    try { localStorage.removeItem(KEY) } catch {}
  }
  const go = (s: Screen) => { if (prefs.sounds) click(); open(s) }
  const available = prefs.widgets.filter((w) => w !== "pets" || data?.pets)
  const cur = api.state.current
  const style = { background: look(prefs, api.state.color) }
  const surface = prefs.style === "solid" ? "bg-[#171221]/85" : "bg-white/5 backdrop-blur-md"

  if (editing) return (
    <SettingsPage prefs={prefs} change={change} reset={reset} pets={Boolean(data?.pets)} song={api.state.color} onBack={() => setEditing(false)}
      share={data?.canManage ? async () => { if (await api.act({ type: "hub.default", prefs })) { setToast(true); setEditing(false) } } : undefined} />
  )

  const meta: Record<Widget, { label: HubKey; icon: typeof Music }> = {
    music: { label: "hub.music", icon: Music }, wrapped: { label: "hub.wrapped", icon: Sparkles }, pets: { label: "hub.pets", icon: PawPrint },
  }
  const tile = (id: Widget) => {
    const wide = prefs.sizes[id] !== "small"
    return (
      <div key={id} className={`lw-in min-w-0 ${wide ? "col-span-2" : ""}`}>
        <div className={`relative overflow-hidden rounded-3xl border border-white/10 shadow-xl transition hover:-translate-y-0.5 ${wide ? "h-36 sm:h-40" : "aspect-square sm:aspect-auto sm:h-40"} ${surface}`}>
          <button aria-label={t(meta[id].label)} onClick={() => go(id)} className="absolute inset-0 text-left">
            {id === "pets" ? <><EggScene /><span className="absolute left-4 top-1/2 text-sm font-semibold">{t("hub.petsText")}</span></> : id === "music" ? (
              <span className="flex h-full items-center gap-3 p-4">
                {cur && <Cover src={cur.artwork} className="h-16 w-16 shrink-0 rounded-xl" />}
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{cur?.title ?? t("hub.nothingPlaying")}</span>
                  <span className="block truncate text-sm text-white/60">{cur?.artist ?? t("hub.openMusic")}</span>
                </span>
                {!cur && <Logo className="h-24 w-24 rotate-6 drop-shadow-2xl" />}
              </span>
            ) : (
              <span className="flex h-full flex-col items-center justify-center gap-2 bg-[var(--accent)]/25 p-3 text-center">
                <span className="flex h-16 w-12 flex-col items-center justify-center rounded-lg bg-white/15 shadow-lg"><Logo className="h-8 w-8" /><span className="text-[10px] font-bold">{now.getFullYear()}</span></span>
                <span className="text-xs font-semibold">{t("hub.wrappedYear", { year: now.getFullYear() })}</span>
              </span>
            )}
          </button>
          {id === "music" && cur && (
            <button aria-label={t("hub.nowPlaying")} onClick={() => api.control(api.state.paused ? "resume" : "pause")} className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-white text-black">
              {api.state.paused ? <Play className="h-4 w-4 fill-current" /> : <Pause className="h-4 w-4 fill-current" />}
            </button>
          )}
        </div>
        <p className="mt-1.5 text-center text-xs font-medium text-white/80">{t(meta[id].label)}</p>
      </div>
    )
  }

  return (
    <div className="relative flex min-h-full flex-col px-4 pb-4 pt-[calc(0.75rem+var(--discord-safe-area-inset-top,env(safe-area-inset-top,0px)))]" style={style}>
      {prefs.artwork && <Logo className="pointer-events-none absolute left-1/2 top-1/3 h-72 w-72 -translate-x-1/2 opacity-10" />}
      <header className="relative mx-auto flex w-full max-w-lg items-center justify-between">
        <h1 className="flex items-center gap-2 text-lg font-bold"><Logo className="h-6 w-6" />{t("top.hub")}</h1>
        {prefs.clockOn && <p className="text-base font-semibold tabular-nums" style={{ fontFamily: FONTS[prefs.font] }}>{timeText(prefs, locale, now)}</p>}
      </header>
      <div className="relative mx-auto my-auto grid w-full max-w-lg grid-cols-2 gap-3 py-4">{available.map(tile)}</div>
      {toast && <p role="status" className="lw-pop relative mx-auto mb-2 rounded-full bg-black/70 px-4 py-1.5 text-xs font-semibold">{t("hub.defaultSet")}</p>}
      <nav className="relative mx-auto flex items-center gap-2 rounded-3xl border border-white/10 bg-black/40 p-2 backdrop-blur-xl">
        {available.map((id) => {
          const Icon = meta[id].icon
          return (
            <button key={id} aria-label={t(meta[id].label)} title={t(meta[id].label)} onClick={() => go(id)} className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 transition hover:-translate-y-1 hover:bg-white/20">
              {id === "music" ? <Logo className="h-8 w-8" /> : <Icon className="h-6 w-6" />}
            </button>
          )
        })}
        <span aria-hidden className="h-8 w-px bg-white/20" />
        <button aria-label={t("hub.settings")} title={t("hub.settings")} onClick={() => setEditing(true)} className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 transition hover:-translate-y-1 hover:bg-white/20"><Settings className="h-6 w-6" /></button>
      </nav>
    </div>
  )
}

function Segments<T extends string>({ value, options, onPick }: { value: T; options: [T, string][]; onPick: (v: T) => void }) {
  return (
    <div className="flex rounded-full bg-white/5 p-1">
      {options.map(([id, name]) => <button key={id} aria-pressed={value === id} onClick={() => onPick(id)} className={`flex-1 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${value === id ? "bg-white/15" : "text-white/50 hover:text-white"}`}>{name}</button>)}
    </div>
  )
}

function Switch({ on, label, onChange }: { on: boolean; label: string; onChange: (v: boolean) => void }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={`h-6 w-11 shrink-0 rounded-full p-0.5 transition-colors ${on ? "bg-[var(--accent)]" : "bg-white/20"}`}>
      <span className={`block h-5 w-5 rounded-full bg-white transition-transform ${on ? "translate-x-5" : ""}`} />
    </button>
  )
}

const TABS = ["themes", "backgrounds", "widgets", "clock"] as const

function SettingsPage({ prefs, change, reset, share, pets, song, onBack }: {
  prefs: Prefs; change: (p: Partial<Prefs>) => void; reset: () => void; share?: () => void; pets: boolean; song: string | null; onBack: () => void
}) {
  const t = useMessages(hubMessages)
  const locale = useLocale()
  const now = useNow()
  const [tab, setTab] = useState<(typeof TABS)[number]>("themes")
  const [zones] = useState<string[]>(() => (Intl as unknown as { supportedValuesOf?: (k: string) => string[] }).supportedValuesOf?.("timeZone") ?? [])
  const shown = prefs.widgets.filter((w) => w !== "pets" || pets)
  const move = (id: Widget, by: number) => {
    const list = [...prefs.widgets]
    const i = list.indexOf(id), j = i + by
    if (j < 0 || j >= list.length) return
    ;[list[i], list[j]] = [list[j], list[i]]
    change({ widgets: list })
  }
  const card = (on: boolean) => `h-20 w-full rounded-2xl border-2 transition ${on ? "border-white" : "border-white/10 hover:border-white/30"}`
  return (
    <div className="lw-in min-h-full bg-[#0f0c16] px-4 pb-6 pt-[calc(0.75rem+var(--discord-safe-area-inset-top,env(safe-area-inset-top,0px)))]">
      <div className="mx-auto max-w-lg space-y-3 text-sm">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold"><ArrowLeft className="h-3.5 w-3.5" />{t("top.hub")}</button>
          <h1 className="flex-1 text-lg font-bold">{t("hub.settings")}</h1>
          <span className="text-xs">{t("hub.sounds")}</span><Switch on={prefs.sounds} label={t("hub.sounds")} onChange={(sounds) => change({ sounds })} />
        </div>
        <div className="flex gap-2">
          <button onClick={reset} className="rounded-full bg-white/10 px-4 py-2 text-xs font-semibold">{t("hub.reset")}</button>
          {share && <button onClick={share} className="flex-1 rounded-full bg-[var(--accent)]/40 px-4 py-2 text-xs font-semibold hover:bg-[var(--accent)]/60">{t("hub.setDefault")}</button>}
        </div>
        <Segments value={tab} options={TABS.map((id) => [id, t(`hub.${id === "themes" ? "themes" : id}` as HubKey)])} onPick={setTab} />

        {tab === "themes" && (
          <div className="grid grid-cols-2 gap-3">
            {(Object.keys(THEMES) as (keyof typeof THEMES)[]).map((id) => (
              <button key={id} onClick={() => change({ theme: id, color: "", matchSong: false, ...PRESETS[id] })} aria-pressed={prefs.theme === id} className="text-center text-xs font-medium">
                <span className={`relative block overflow-hidden ${card(prefs.theme === id)} !h-28`} style={{ background: background(PRESETS[id].shape!, THEMES[id].base, THEMES[id].tint) }}>
                  <span className="absolute left-3 right-3 top-4 h-8 rounded-lg bg-white/15" /><span className="absolute bottom-3 left-1/4 right-1/4 h-3 rounded-full bg-black/40" />
                </span>
                <span className="mt-1 inline-flex items-center gap-1">{THEMES[id].name}{prefs.theme === id && <Check className="h-3 w-3" />}</span>
              </button>
            ))}
          </div>
        )}

        {tab === "backgrounds" && <>
          <p className="font-semibold">{t("hub.shape")}</p>
          <div className="grid grid-cols-4 gap-2">
            {SHAPES.map((id) => (
              <button key={id} onClick={() => change({ shape: id })} aria-pressed={prefs.shape === id} className="text-center text-[11px]">
                <span className={`block ${card(prefs.shape === id)}`} style={{ background: look({ ...prefs, shape: id }, song) }} />
                <span className="mt-1 block">{t(`hub.shape.${id}`)}</span>
              </button>
            ))}
          </div>
          <p className="font-semibold">{t("hub.colour")}</p>
          <div className="grid grid-cols-4 justify-items-center gap-3">
            {COLORS.map((c) => (
              <button key={c} aria-label={c} aria-pressed={prefs.color === c} onClick={() => change({ color: c, matchSong: false })} className={`flex h-9 w-9 items-center justify-center rounded-full ${prefs.color === c ? "ring-2 ring-white ring-offset-2 ring-offset-[#0f0c16]" : ""}`} style={{ background: c }}>
                {prefs.color === c && <Check className="h-4 w-4" />}
              </button>
            ))}
          </div>
          {([["matchSong", "hub.source.song"], ["artwork", "hub.source.theme"]] as const).map(([key, label]) => (
            <div key={key} className="flex items-center justify-between"><span>{t(label)}</span><Switch on={prefs[key]} label={t(label)} onChange={(v) => change({ [key]: v })} /></div>
          ))}
        </>}

        {tab === "widgets" && <>
          <Segments value={prefs.style} options={[["solid", t("hub.style.solid")], ["clear", t("hub.style.clear")]]} onPick={(style) => change({ style })} />
          {shown.map((id, i) => (
            <div key={id} className="flex items-center gap-2 rounded-2xl bg-white/5 p-2">
              <button aria-label={t("hub.remove")} title={t("hub.remove")} onClick={() => change({ widgets: prefs.widgets.filter((w) => w !== id) })} className="rounded-full bg-white/10 p-1.5"><Minus className="h-3 w-3" /></button>
              <span className="min-w-0 flex-1 truncate font-semibold">{t(`hub.${id}` as HubKey)}</span>
              <div className="w-36"><Segments value={prefs.sizes[id] ?? "wide"} options={[["small", t("hub.size.small")], ["wide", t("hub.size.wide")]]} onPick={(v) => change({ sizes: { ...prefs.sizes, [id]: v } })} /></div>
              <button aria-label={t("hub.moveUp")} disabled={i === 0} onClick={() => move(id, -1)} className="p-1 disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button>
              <button aria-label={t("hub.moveDown")} disabled={i === shown.length - 1} onClick={() => move(id, 1)} className="p-1 disabled:opacity-30"><ArrowDown className="h-4 w-4" /></button>
            </div>
          ))}
          {ALL_WIDGETS.filter((w) => !prefs.widgets.includes(w) && (w !== "pets" || pets)).map((id) => (
            <button key={id} onClick={() => change({ widgets: [...prefs.widgets, id] })} className={`inline-flex items-center gap-1 ${chip(false)}`}><Plus className="h-3.5 w-3.5" />{t("hub.addBack")}: {t(`hub.${id}` as HubKey)}</button>
          ))}
        </>}

        {tab === "clock" && <>
          <div className="flex items-center justify-between">
            <p className="text-3xl font-bold tabular-nums" style={{ fontFamily: FONTS[prefs.font] }}>{timeText(prefs, locale, now)}</p>
            <Switch on={prefs.clockOn} label={t("hub.clock")} onChange={(clockOn) => change({ clockOn })} />
          </div>
          <Segments value={prefs.hour12 ? "12" : "24"} options={[["12", t("hub.clock.12h")], ["24", t("hub.clock.24h")]]} onPick={(v) => change({ hour12: v === "12" })} />
          <label className="block"><span className="mb-1 block font-semibold">{t("hub.zone")}</span>
            <select value={prefs.zone} onChange={(e) => change({ zone: e.target.value })} className="w-full rounded-2xl bg-white/5 px-3 py-3 [&>option]:text-black">
              <option value="">{t("hub.zoneAuto")}</option>
              {zones.map((z) => <option key={z} value={z}>{z}</option>)}
            </select>
          </label>
          <p className="font-semibold">{t("hub.font")}</p>
          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(FONTS) as (keyof typeof FONTS)[]).map((id) => (
              <button key={id} aria-pressed={prefs.font === id} onClick={() => change({ font: id })} className={`rounded-2xl border-2 bg-white/5 py-3 font-bold tabular-nums ${prefs.font === id ? "border-white" : "border-transparent"}`} style={{ fontFamily: FONTS[id] }}>{timeText(prefs, locale, now)}</button>
            ))}
          </div>
        </>}
      </div>
    </div>
  )
}

function Back({ onBack }: { onBack: () => void }) {
  const t = useMessages(hubMessages)
  return <button onClick={onBack} className={`inline-flex items-center gap-1 ${chip(false)}`}><ArrowLeft className="h-4 w-4" />{t("hub.back")}</button>
}

interface Wrapped {
  plays: number; minutes: number; requested: number; songCount: number; artistCount: number
  songs: { title: string; artist: string; artwork: string | null; plays: number }[]
  artists: { name: string; artwork: string | null; plays: number }[]
  times: number[]
}

const mostCommon = (list: number[]) => {
  const counts = new Map<number, number>()
  for (const v of list) counts.set(v, (counts.get(v) ?? 0) + 1)
  return [...counts].sort((a, b) => b[1] - a[1])[0]?.[0]
}

function savedTheme(): keyof typeof THEMES {
  try {
    const v = localStorage.getItem("lowest.wrapped")
    return v && v in THEMES ? v as keyof typeof THEMES : "dusk"
  } catch { return "dusk" }
}

export function WrappedView({ api, onBack }: { api: ActivityApi; onBack: () => void }) {
  const t = useMessages(hubMessages)
  const locale = useLocale()
  const [data, setData] = useState<Wrapped | null | undefined>(undefined)
  const [theme, setTheme] = useState(savedTheme)
  const { load } = api
  useEffect(() => { load<Wrapped>("wrapped").then(setData) }, [load])
  const pickTheme = (id: keyof typeof THEMES) => {
    setTheme(id)
    try { localStorage.setItem("lowest.wrapped", id) } catch {}
  }
  const card = "rounded-3xl p-5 shadow-xl"
  const style = { background: `linear-gradient(160deg, ${THEMES[theme].tint}, ${THEMES[theme].base})` }
  const hour = data ? mostCommon(data.times.map((ms) => new Date(ms).getHours())) : undefined
  const day = data ? mostCommon(data.times.map((ms) => new Date(ms).getDay())) : undefined
  // 2023-01-01 was a Sunday.
  const dayName = day === undefined ? "" : new Date(2023, 0, 1 + day).toLocaleDateString(locale, { weekday: "long" })

  return (
    <div className="mx-auto max-w-2xl px-4 py-5">
      <div className="flex items-center justify-between"><Back onBack={onBack} /><h1 className="text-xl font-bold">{t("wrapped.title")}</h1></div>
      {data === undefined && <p className="mt-6 text-sm text-white/50">…</p>}
      {data === null && <p className="mt-6 text-sm text-white/60">{t("discordOnly")}</p>}
      {data && data.plays === 0 && <p className="mt-6 text-sm text-white/60">{t("wrapped.empty")}</p>}
      {data && data.plays > 0 && <div className="mt-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">{t("wrapped.theme")}
          {(Object.keys(THEMES) as (keyof typeof THEMES)[]).map((id) => <button key={id} className={chip(theme === id)} onClick={() => pickTheme(id)}>{THEMES[id].name}</button>)}
        </div>
        <p className="text-xs text-white/50">{t("wrapped.text", { count: data.plays })}</p>
        <div className={card} style={style}>
          <p className="text-5xl font-black">{data.minutes}</p><p className="text-white/70">{t("wrapped.minutes")}</p>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            {([[data.songCount, "wrapped.songs"], [data.artistCount, "wrapped.artists"], [data.requested, "wrapped.requested"]] as const).map(([v, k]) => (
              <div key={k}><p className="text-2xl font-bold">{v}</p><p className="text-[11px] text-white/60">{t(k)}</p></div>
            ))}
          </div>
        </div>
        {([["wrapped.topArtists", data.artists.map((a) => ({ name: a.name, sub: "", art: a.artwork, plays: a.plays }))],
          ["wrapped.topSongs", data.songs.map((s) => ({ name: s.title, sub: s.artist, art: s.artwork, plays: s.plays }))]] as const).map(([title, rows]) => (
          <div key={title} className={card} style={style}>
            <h2 className="mb-3 text-lg font-semibold">{t(title)}</h2>
            {rows.map((r, i) => (
              <div key={`${r.name}-${i}`} className="mb-2 flex items-center gap-3">
                <span className="w-5 text-lg font-bold text-white/60">{i + 1}</span>
                <Cover src={r.art} className="h-11 w-11 rounded-lg" />
                <div className="min-w-0 flex-1"><p className="truncate font-medium">{r.name}</p>{r.sub && <p className="truncate text-xs text-white/60">{r.sub}</p>}</div>
                <span className="text-xs text-white/60">{t("wrapped.plays", { n: r.plays })}</span>
              </div>
            ))}
          </div>
        ))}
        <div className="grid grid-cols-2 gap-3">
          <div className={card} style={style}><p className="text-xs text-white/60">{t("wrapped.peakHour")}</p><p className="text-3xl font-bold">{hour}:00</p></div>
          <div className={card} style={style}><p className="text-xs text-white/60">{t("wrapped.peakDay")}</p><p className="text-3xl font-bold capitalize">{dayName}</p></div>
        </div>
      </div>}
    </div>
  )
}

interface Pet { name: string; species: string; bond: number; xp: number; level: number; food: number; clean: number; energy: number; joy: number; tricks: string[] }
const ICON: Record<string, string> = { cat: "🐱", dog: "🐶", rabbit: "🐰", fox: "🦊" }

export function PetsView({ api, onBack }: { api: ActivityApi; onBack: () => void }) {
  const t = useMessages(hubMessages)
  const [data, setData] = useState<{ enabled: boolean; pet: Pet | null } | null | undefined>(undefined)
  const { load } = api
  useEffect(() => { load<{ enabled: boolean; pet: Pet | null }>("pets").then(setData) }, [load])
  const pet = data?.pet
  return (
    <div className="mx-auto max-w-md px-4 py-5">
      <div className="flex items-center justify-between"><Back onBack={onBack} /><h1 className="text-xl font-bold">{t("hub.pets")}</h1></div>
      {data === null && <p className="mt-6 text-sm text-white/60">{t("discordOnly")}</p>}
      {data && !pet && <p className="mt-6 text-sm text-white/60">{t(data.enabled ? "pets.none" : "pets.disabled")}</p>}
      {pet && (
        <div className="mt-4 rounded-3xl border border-white/10 bg-white/5 p-5">
          <p className="text-center text-6xl">{ICON[pet.species] ?? "🐾"}</p>
          <p className="mt-2 text-center text-2xl font-bold">{pet.name}</p>
          <p className="text-center text-xs text-white/60">{t("pets.level", { level: pet.level })} · XP {pet.xp} · {t("pets.bond")} {pet.bond}</p>
          {(["food", "clean", "energy", "joy"] as const).map((k) => (
            <div key={k} className="mt-3">
              <p className="flex justify-between text-xs"><span>{t(`pets.${k}`)}</span><span>{pet[k]}</span></p>
              <div className="h-2 rounded-full bg-white/10"><div className="h-2 rounded-full bg-[var(--accent)]" style={{ width: `${pet[k]}%` }} /></div>
            </div>
          ))}
          {pet.tricks.length > 0 && <p className="mt-3 text-xs text-white/60">{t("pets.tricks")}: {pet.tricks.join(", ")}</p>}
          <p className="mt-3 text-xs text-white/50">{t("pets.care")}</p>
        </div>
      )}
    </div>
  )
}
