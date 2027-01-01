"use client"

import { memo, useEffect, useMemo, useRef, useState } from "react"
import { Check, ChevronLeft, ChevronRight, GripVertical, Minus, Plus } from "lucide-react"
import { useLocale, useMessages } from "@/components/site/locale"
import { hubMessages, type HubKey } from "@/lib/i18n/areas/activity-hub"
import { ALL_WIDGETS, COLORS, DEFAULTS, FONTS, colorFor, presetOf, timeText, type Prefs, type Widget } from "@/lib/activity/prefs"
import { Backdrop, Mascot, Pixel, SHAPES, THEMES, type ThemeId } from "./art"
import { HubFace, useNow, type HubInfo } from "./hub"
import { Logo } from "./brand"

const TABS = ["themes", "backgrounds", "widgets", "clock"] as const
type Tab = (typeof TABS)[number]
const ring = (on: boolean) => `border-2 ${on ? "border-violet-300" : "border-transparent"}`

export function Segments<T extends string>({ value, options, onPick, className = "" }: { value: T; options: [T, string][]; onPick: (v: T) => void; className?: string }) {
  const at = Math.max(0, options.findIndex(([id]) => id === value))
  return (
    <div className={`relative grid rounded-full bg-white/[.06] p-1 ${className}`} style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0,1fr))` }}>
      <span aria-hidden className="absolute inset-y-1 left-1 rounded-full bg-white/[.11] transition-transform duration-300 ease-[cubic-bezier(.3,1.2,.4,1)]" style={{ width: `calc((100% - .5rem) / ${options.length})`, transform: `translateX(${at * 100}%)` }} />
      {options.map(([id, name]) => <button key={id} aria-pressed={value === id} onClick={() => onPick(id)} className={`relative truncate rounded-full px-1 py-2 text-[12px] min-[400px]:text-[13px] font-medium ${value === id ? "text-white" : "text-white/70"}`}>{name}</button>)}
    </div>
  )
}

export function Switch({ on, label, onChange }: { on: boolean; label: string; onChange: (v: boolean) => void }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={`h-7 w-12 shrink-0 rounded-full p-0.5 transition-colors ${on ? "bg-violet-500/70" : "bg-white/10"}`}>
      <span className={`block h-6 w-6 rounded-full bg-white transition-transform duration-200 ease-[cubic-bezier(.3,1.3,.4,1)] ${on ? "translate-x-5" : ""}`} />
    </button>
  )
}

const SAMPLE: HubInfo = { voice: false, title: null, artist: null, artwork: null, paused: false, pets: true, hasPet: false, recap: false }

/** A real hub drawn at phone size and scaled down into the card. */
const Miniature = memo(function Miniature({ id, year }: { id: ThemeId; year: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [scale, setScale] = useState(0.45)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const watch = new ResizeObserver(() => el.clientWidth && setScale(el.clientWidth / 390))
    watch.observe(el)
    return () => watch.disconnect()
  }, [])
  const prefs: Prefs = { ...DEFAULTS, ...presetOf(id) }
  return (
    <span ref={ref} aria-hidden className="relative block aspect-[390/450] w-full overflow-hidden">
      <span className="pointer-events-none absolute left-0 top-0 block origin-top-left" style={{ width: 390, height: 450, transform: `scale(${scale})`, "--row": "86px", "--top": "0px", "--bottom": "0px" } as React.CSSProperties}>
        <HubFace preview prefs={prefs} info={SAMPLE} year={year} time="6:45" />
      </span>
    </span>
  )
})

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="flex min-h-14 items-center justify-between gap-3"><span className="text-[17px] font-semibold">{label}</span>{children}</div>
}

function WidgetIcon({ id }: { id: Widget }) {
  const box = "h-6 w-6 shrink-0 overflow-hidden rounded-md"
  if (id === "nib") return <Mascot className={box} />
  if (id === "pets") return <Pixel kind="tile" className={box} />
  return <span className={`${box} flex items-center justify-center ${id === "music" ? "bg-white" : "bg-violet-900"}`}><Logo className="h-5 w-5 text-black" /></span>
}

const ROW = 68

/** Rows reorder by dragging the handle; only transforms move while the finger is down. */
function WidgetList({ prefs, change, pets }: { prefs: Prefs; change: (p: Partial<Prefs>) => void; pets: boolean }) {
  const t = useMessages(hubMessages)
  const shown = prefs.widgets.filter((w) => w !== "pets" || pets)
  const [drag, setDrag] = useState<{ id: Widget; from: number; y: number; dy: number } | null>(null)
  const to = drag ? Math.max(0, Math.min(shown.length - 1, drag.from + Math.round(drag.dy / ROW))) : 0
  const move = (from: number, target: number) => {
    if (from === target || target < 0 || target >= shown.length) return
    const list = [...shown]
    list.splice(target, 0, ...list.splice(from, 1))
    change({ widgets: [...list, ...prefs.widgets.filter((w) => !shown.includes(w))] })
  }
  return (
    <div>
      {shown.map((id, i) => {
        const held = drag?.id === id
        const shift = !drag ? 0 : held ? drag.dy : drag.from < i && i <= to ? -ROW : to <= i && i < drag.from ? ROW : 0
        return (
          <div key={id} className={`flex items-center gap-2 ${held ? "relative z-10 scale-[1.02]" : drag ? "transition-transform duration-200" : ""}`} style={{ height: ROW, transform: `translate3d(0, ${shift}px, 0)` }}>
            <button aria-label={t("hub.remove")} title={t("hub.remove")} onClick={() => change({ widgets: prefs.widgets.filter((w) => w !== id) })} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/[.06]"><Minus className="h-4 w-4" /></button>
            <WidgetIcon id={id} />
            <span className="min-w-0 flex-1 truncate text-[15px] font-bold">{t(`hub.${id}` as HubKey)}</span>
            <Segments className="w-36 shrink-0" value={prefs.sizes[id] ?? "wide"} options={[["small", t("hub.size.small")], ["wide", t("hub.size.wide")]]} onPick={(v) => change({ sizes: { ...prefs.sizes, [id]: v } })} />
            <button aria-label={t("queue.drag", { title: t(`hub.${id}` as HubKey) })}
              onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setDrag({ id, from: i, y: e.clientY, dy: 0 }) }}
              onPointerMove={(e) => held && setDrag((d) => d && { ...d, dy: e.clientY - d.y })}
              onPointerUp={() => { if (drag) move(drag.from, to); setDrag(null) }}
              onPointerCancel={() => setDrag(null)}
              onKeyDown={(e) => { if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); move(i, i + (e.key === "ArrowUp" ? -1 : 1)) } }}
              style={{ touchAction: "none" }} className="flex h-9 w-9 shrink-0 cursor-grab items-center justify-center rounded-full bg-white/[.06]"><GripVertical className="h-4 w-4 text-white/60" /></button>
          </div>
        )
      })}
      {ALL_WIDGETS.filter((w) => !prefs.widgets.includes(w) && (w !== "pets" || pets)).map((id) => (
        <button key={id} onClick={() => change({ widgets: [...prefs.widgets, id] })} className="mr-2 mt-2 inline-flex items-center gap-1 rounded-full bg-white/[.08] px-4 py-2 text-sm"><Plus className="h-4 w-4" />{t("hub.addBack")}: {t(`hub.${id}` as HubKey)}</button>
      ))}
    </div>
  )
}

const zoneCity = (zone: string) => zone.split("/").pop()!.replace(/_/g, " ")

function offsetOf(zone: string, now: Date) {
  try {
    return new Intl.DateTimeFormat("en-US", { timeZone: zone, timeZoneName: "shortOffset" }).formatToParts(now).find((p) => p.type === "timeZoneName")?.value ?? ""
  } catch { return "" }
}

function ZoneSheet({ value, onPick, onClose }: { value: string; onPick: (z: string) => void; onClose: () => void }) {
  const t = useMessages(hubMessages)
  const [query, setQuery] = useState("")
  const now = useMemo(() => new Date(), [])
  const zones = useMemo<string[]>(() => (Intl as unknown as { supportedValuesOf?: (k: string) => string[] }).supportedValuesOf?.("timeZone") ?? [], [])
  const q = query.trim().toLowerCase().replace(/ /g, "_")
  const list = q ? zones.filter((z) => z.toLowerCase().includes(q)) : zones
  const row = (zone: string, title: string, sub: string) => (
    <button key={zone || "auto"} onClick={() => { onPick(zone); onClose() }} className="flex w-full items-center justify-between gap-3 rounded-2xl px-3 py-2.5 text-left hover:bg-white/10" style={{ contentVisibility: "auto", containIntrinsicSize: "auto 52px" }}>
      <span className="min-w-0"><span className="block truncate text-[15px] font-medium">{title}</span><span className="block truncate text-xs text-white/50">{sub}</span></span>
      {value === zone && <Check className="h-4 w-4 shrink-0" />}
    </button>
  )
  return (
    <div role="dialog" aria-label={t("hub.zone")} className="absolute inset-0 z-40 flex flex-col justify-end">
      <button aria-label={t("lib.close")} onClick={onClose} className="lw-fade absolute inset-0 bg-black/60" />
      <div className="lw-sheet relative flex h-[75%] w-full flex-col rounded-t-[28px] bg-[#1c1a22] p-4 md:mx-auto md:max-w-lg">
        <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-bold">{t("hub.zone")}</h2><button onClick={onClose} className="rounded-full bg-white/10 px-3 py-1.5 text-sm">{t("lib.close")}</button></div>
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("zone.search")} aria-label={t("zone.search")} className="mb-2 w-full shrink-0 rounded-full bg-white/[.08] px-4 py-2.5 text-base outline-none placeholder:text-white/40" />
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-[var(--bottom,0px)]">
          {!q && row("", t("hub.zoneAuto"), zoneCity(Intl.DateTimeFormat().resolvedOptions().timeZone))}
          {list.map((z) => row(z, zoneCity(z), `${z} ${q ? offsetOf(z, now) : ""}`))}
        </div>
      </div>
    </div>
  )
}

interface Props {
  prefs: Prefs
  change: (p: Partial<Prefs>) => void
  reset: () => void
  share?: () => void
  pets: boolean
  song: string | null
  year: number
  onBack: () => void
}

export const SettingsView = memo(function SettingsView({ prefs, change, reset, share, pets, song, year, onBack }: Props) {
  const t = useMessages(hubMessages)
  const locale = useLocale()
  const now = useNow()
  const [tab, setTab] = useState<Tab>("themes")
  const [zoneOpen, setZoneOpen] = useState(false)
  const colorName = COLORS.find(([, hex]) => hex === prefs.color)?.[0]
  const color = colorFor(prefs, song)
  const time = timeText(prefs, locale, now)
  return (
    <div className="relative h-full bg-[#121116]">
      <div className="h-full overflow-y-auto px-3 pb-[calc(var(--bottom,0px)+1.5rem)] pt-[calc(var(--top,0px)+0.5rem)]">
        <div className="mx-auto max-w-lg space-y-3">
          <div className="flex items-center gap-3">
            <button onClick={onBack} className="inline-flex h-11 items-center gap-0.5 rounded-full bg-white/[.06] pl-2.5 pr-3.5 text-sm"><ChevronLeft className="h-4 w-4" />{t("top.hub")}</button>
            <h1 className="min-w-0 flex-1 truncate text-xl font-bold">{t("hub.settings")}</h1>
            <span className="text-[15px] font-medium">{t("hub.sounds")}</span><Switch on={prefs.sounds} label={t("hub.sounds")} onChange={(sounds) => change({ sounds })} />
          </div>
          <div className="flex gap-2">
            <button onClick={reset} className="h-11 rounded-full bg-white/[.06] px-4 text-sm">{t("hub.reset")}</button>
            {share && <button onClick={share} className="h-11 min-w-0 flex-1 truncate rounded-full bg-violet-400/20 px-4 text-sm font-medium text-violet-100">{t("hub.setDefault")}</button>}
          </div>
          <Segments value={tab} options={TABS.map((id) => [id, t(`hub.${id}` as HubKey)])} onPick={setTab} />

          {/* Kept mounted: drawing the four miniatures again would stall the switch. */}
              <div className={`grid-cols-2 gap-x-3 gap-y-4 ${tab === "themes" ? "grid" : "hidden"}`}>
                {(Object.keys(THEMES) as ThemeId[]).map((id) => (
                  <button key={id} onClick={() => change(presetOf(id))} aria-pressed={prefs.theme === id} className="text-center">
                    <span className={`block overflow-hidden rounded-3xl p-0.5 ${ring(prefs.theme === id)}`}><span className="block overflow-hidden rounded-[19px]"><Miniature id={id} year={year} /></span></span>
                    <span className="mt-2 inline-flex items-center gap-1 text-[15px] font-semibold">{THEMES[id].name}{prefs.theme === id && <Check className="h-4 w-4" />}</span>
                  </button>
                ))}
              </div>
          <div key={tab} className="lw-in space-y-3">
            {tab === "backgrounds" && <>
              <p className="pt-1 text-[17px] font-semibold">{t("hub.shape")}</p>
              <div className="grid grid-cols-4 gap-2">
                {SHAPES.map((id) => (
                  <button key={id} onClick={() => change({ shape: id })} aria-pressed={prefs.shape === id} className="text-center text-[13px]">
                    <span className={`block overflow-hidden rounded-[20px] p-0.5 ${ring(prefs.shape === id)}`}>
                      <span className="block aspect-square overflow-hidden rounded-2xl"><Backdrop shape={id} color={color} base={THEMES[prefs.theme].base} className="h-full w-full" /></span>
                    </span>
                    <span className="mt-1 block truncate">{t(`hub.shape.${id}`)}</span>
                  </button>
                ))}
              </div>
              <div className="flex items-baseline justify-between pt-1"><p className="text-[17px] font-semibold">{t("hub.colour")}</p><span className="text-sm text-white/50">{colorName ? t(`color.${colorName}` as HubKey) : THEMES[prefs.theme].name}</span></div>
              <div className="grid grid-cols-4 justify-items-center gap-3">
                {COLORS.map(([name, hex]) => (
                  <button key={name} aria-label={t(`color.${name}` as HubKey)} aria-pressed={prefs.color === hex} onClick={() => change({ color: hex, matchSong: false })} className={`rounded-full p-0.5 ${ring(prefs.color === hex)}`}>
                    <span className="flex h-10 w-10 items-center justify-center rounded-full" style={{ background: hex }}>{prefs.color === hex && <Check className="h-4 w-4" />}</span>
                  </button>
                ))}
              </div>
              <Row label={t("hub.source.song")}><Switch on={prefs.matchSong} label={t("hub.source.song")} onChange={(matchSong) => change({ matchSong })} /></Row>
              <Row label={t("hub.source.theme")}><Switch on={prefs.artwork} label={t("hub.source.theme")} onChange={(artwork) => change({ artwork })} /></Row>
            </>}

            {tab === "widgets" && <>
              <Row label={t("hub.material")}><Segments className="w-40" value={prefs.style} options={[["solid", t("hub.style.solid")], ["clear", t("hub.style.clear")]]} onPick={(style) => change({ style })} /></Row>
              <WidgetList prefs={prefs} change={change} pets={pets} />
            </>}

            {tab === "clock" && <>
              <Row label=""><p className="mr-auto text-4xl font-bold tabular-nums" style={{ fontFamily: FONTS[prefs.font] }}>{time}</p><Switch on={prefs.clockOn} label={t("hub.clock")} onChange={(clockOn) => change({ clockOn })} /></Row>
              <Segments value={prefs.hour12 ? "12" : "24"} options={[["12", t("hub.clock.12h")], ["24", t("hub.clock.24h")]]} onPick={(v) => change({ hour12: v === "12" })} />
              <p className="pt-1 text-[17px] font-semibold">{t("hub.zone")}</p>
              <button onClick={() => setZoneOpen(true)} className="flex w-full items-center justify-between rounded-3xl bg-white/[.06] px-4 py-3 text-left">
                <span><span className="block text-[15px] font-medium">{prefs.zone ? zoneCity(prefs.zone) : t("hub.zoneAuto")}</span><span className="block text-[13px] text-white/50">{prefs.zone || zoneCity(Intl.DateTimeFormat().resolvedOptions().timeZone)}</span></span>
                <ChevronRight className="h-5 w-5" />
              </button>
              <p className="pt-1 text-[17px] font-semibold">{t("hub.font")}</p>
              <div className="grid grid-cols-2 gap-2">
                {(Object.keys(FONTS) as (keyof typeof FONTS)[]).map((id) => (
                  <button key={id} aria-pressed={prefs.font === id} onClick={() => change({ font: id })} className={`h-16 rounded-3xl text-lg font-bold tabular-nums ${ring(prefs.font === id)} ${prefs.font === id ? "bg-violet-400/20" : "bg-white/[.06]"}`} style={{ fontFamily: FONTS[id] }}>{time}</button>
                ))}
              </div>
            </>}
          </div>
        </div>
      </div>
      {zoneOpen && <ZoneSheet value={prefs.zone} onPick={(zone) => change({ zone })} onClose={() => setZoneOpen(false)} />}
    </div>
  )
})
