"use client"

import { memo, useEffect, useState } from "react"
import { Pause, Play, Settings, Sparkles } from "lucide-react"
import { useLocale, useMessages } from "@/components/site/locale"
import { hubMessages, type HubKey } from "@/lib/i18n/areas/activity-hub"
import { FONTS, colorFor, timeText, type Prefs, type Widget } from "@/lib/activity/prefs"
import { img } from "@/lib/activity/state"
import { Backdrop, Badge, Mascot, Pixel, THEMES, VinylLogo } from "./art"
import { Logo } from "./brand"
import { originOf, type Origin } from "./motion"

export type Screen = "hub" | "music" | "wrapped" | "pets" | "settings"

export interface HubData { canManage: boolean; listeners?: unknown[]; pets: boolean; hasPet?: boolean; recap?: boolean; defaults: Partial<Prefs> }

/** What the tiles show; plain values so the hub only redraws when they change. */
export interface HubInfo {
  voice: boolean
  title: string | null
  artist: string | null
  artwork: string | null
  paused: boolean
  pets: boolean
  hasPet: boolean
  recap: boolean
}

export function useNow() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => { const timer = setInterval(() => setNow(new Date()), 5000); return () => clearInterval(timer) }, [])
  return now
}

const LABEL: Record<Widget, HubKey> = { music: "hub.music", wrapped: "hub.wrapped", nib: "hub.nib", pets: "hub.pets" }

function DockIcon({ id }: { id: Widget }) {
  if (id === "music") return <span className="flex h-full w-full items-center justify-center bg-white"><VinylLogo className="h-[82%] w-[82%]" /></span>
  if (id === "wrapped") return <span className="flex h-full w-full items-center justify-center bg-[linear-gradient(150deg,#37275e,#1b1330)]"><Sparkles className="h-1/2 w-1/2 text-violet-200" /></span>
  if (id === "nib") return <Mascot className="h-full w-full" />
  return <Pixel kind="tile" className="h-full w-full" />
}

interface FaceProps {
  prefs: Prefs
  info: HubInfo
  year: number
  time: string
  song?: string | null
  /** Miniature used by the theme cards: no buttons, no motion. */
  preview?: boolean
  open?: (screen: Screen, origin: Origin) => void
  soon?: () => void
  toggle?: () => void
}

/** The hub itself. Sizes follow its own box, so a scaled copy is a true miniature. */
export const HubFace = memo(function HubFace({ prefs, info, year, time, song = null, preview, open, soon, toggle }: FaceProps) {
  const t = useMessages(hubMessages)
  const color = colorFor(prefs, song)
  const widgets = prefs.widgets.filter((w) => w !== "pets" || info.pets)
  const surface = prefs.style === "solid" ? "border-white/[.07] bg-[#1b1826]/90" : "border-white/20 bg-white/[.06]"
  const tap = (id: Widget) => (e: React.MouseEvent<HTMLButtonElement>) => {
    if (id === "nib") { setRiding(true); soon?.() }
    else open?.(id, originOf(e.currentTarget))
  }
  const Button = preview ? "span" : "button"
  // Now and then, and when tapped, Nib hops on its board for a moment.
  const [riding, setRiding] = useState(false)
  useEffect(() => {
    if (preview) return
    const timer = setTimeout(() => setRiding((on) => !on), riding ? 2800 : 14000)
    return () => clearTimeout(timer)
  }, [riding, preview])

  const inside = (id: Widget, wide: boolean) => {
    if (id === "pets") return (
      <span className="relative block h-full">
        <Pixel kind="tile" className="absolute inset-0 h-full w-full" />
        <span className={`absolute left-4 drop-shadow-[0_1px_2px_rgba(0,0,0,.8)] ${wide ? "top-1/2 -translate-y-1/2" : "top-3"}`}>
          <span className="block text-base font-bold">{info.hasPet ? t("hub.pets") : t("pets.noneTitle")}</span>
          <span className="block text-[13px] text-white/80">{info.hasPet ? t("hub.petsText") : t("pets.pickEgg")}</span>
        </span>
      </span>
    )
    if (id === "nib") return <span className="relative block h-full w-full"><Mascot full={riding} className="lw-pop h-full w-full" key={riding ? "full" : "face"} /></span>
    if (id === "wrapped") return (
      <span className="flex h-full flex-col items-center justify-center bg-[linear-gradient(165deg,#2c1d4e,#140d26)] p-2 text-center">
        <span className="flex aspect-square h-[60%] items-center justify-center rounded-xl bg-[radial-gradient(circle_at_50%_35%,#4a3180,#1d1236)] shadow-[0_6px_16px_rgba(0,0,0,.35)]">
          <Badge year={year} className="h-[92%] w-auto" />
        </span>
        <span className="mt-2 text-[15px] font-bold leading-tight">{info.recap ? t("wrapped.yours") : t("wrapped.connect")}</span>
        <span className="text-[12px] text-white/60">{t("hub.wrappedYear", { year })}</span>
      </span>
    )
    const title = !info.voice ? t("join.title") : info.title ?? t("hub.nothingPlaying")
    const sub = !info.voice ? t("join.tile") : info.artist ?? t("hub.openMusic")
    const art = info.voice ? img(info.artwork) : null
    return (
      <span className={`flex h-full ${wide ? "items-center gap-3 p-3.5" : "flex-col items-center justify-center gap-1 p-3 text-center"}`}>
        {art && wide ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={art} alt="" className="aspect-square h-[55%] rounded-xl object-cover" draggable={false} />
        ) : !wide && <VinylLogo className="h-[46%] w-[70%]" />}
        <span className={`min-w-0 ${wide ? "flex-1" : "w-full"}`}>
          <span className="block truncate text-[15px] font-bold">{title}</span>
          <span className="block truncate text-[13px] text-white/60">{sub}</span>
        </span>
        {wide && !art && <VinylLogo className="h-[66%] w-[40%] shrink-0" />}
      </span>
    )
  }

  return (
    <div className="relative h-full w-full overflow-hidden" style={{ containerType: "size" }}>
      <Backdrop shape={prefs.shape} color={color} base={THEMES[prefs.theme].base} artwork={prefs.artwork} className="absolute inset-0 h-full w-full" />
      <div className="relative flex h-full flex-col overflow-y-auto pt-[var(--top,0px)]">
        <header className={`mx-auto flex w-full max-w-[27rem] shrink-0 items-center justify-between px-4 py-2 ${preview ? "" : "md:landscape:max-w-none md:landscape:px-6"}`}>
          <h1 className="flex items-center gap-2 text-xl font-bold"><Logo className="h-7 w-7" />{t("top.hub")}</h1>
          {prefs.clockOn && <p className="text-xl font-bold tabular-nums" style={{ fontFamily: FONTS[prefs.font] }}>{time}</p>}
        </header>
        {/* Dense flow lets a small tile move up beside another one. */}
        <div className={`mx-auto my-auto grid w-full max-w-[27rem] shrink-0 grid-flow-row-dense grid-cols-2 gap-x-3 gap-y-1.5 px-3.5 py-1 ${preview ? "" : "md:landscape:max-w-[38rem] md:landscape:grid-cols-3"}`}>
          {widgets.map((id) => {
            const wide = prefs.sizes[id] !== "small"
            return (
              <div key={id} className={`min-w-0 ${wide ? "col-span-2" : ""}`}>
                <div className={`relative h-[var(--row,clamp(6rem,calc((100cqh_-_var(--top,0px)_-_var(--bottom,0px)_-_13.5rem)/3),11.6rem))] overflow-hidden rounded-[26px] border shadow-[0_10px_24px_rgba(0,0,0,.28)] ${surface}`}>
                  <Button {...(preview ? {} : { "aria-label": t(LABEL[id]), onClick: tap(id) })} className="lw-press absolute inset-0 block w-full text-left">{inside(id, wide)}</Button>
                  {id === "music" && info.voice && info.title && !preview && (
                    <button aria-label={t("hub.nowPlaying")} onClick={toggle} className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-white text-black">
                      {info.paused ? <Play className="h-4 w-4 fill-current" /> : <Pause className="h-4 w-4 fill-current" />}
                    </button>
                  )}
                </div>
                <p className="mt-1 text-center text-[13px] font-medium text-white/90">{t(LABEL[id])}</p>
              </div>
            )
          })}
        </div>
        <nav className={`lw-dock relative mx-auto mb-[calc(var(--bottom,0px)+min(4cqh,2rem))] mt-1 flex shrink-0 items-center gap-2.5 rounded-[22px] border border-white/15 p-2 ${prefs.style === "solid" ? "bg-[#2a2537]/90" : "bg-white/10"}`}>
          {widgets.map((id) => (
            <span key={id} className={preview ? "block" : "lw-dock-item"}>
              <Button {...(preview ? {} : { "aria-label": t(LABEL[id]), onClick: tap(id) })} className="block h-[min(15cqw,3.75rem)] w-[min(15cqw,3.75rem)] overflow-hidden rounded-[15px]">
                <DockIcon id={id} />
              </Button>
              {!preview && <span aria-hidden className="lw-tip">{t(LABEL[id])}</span>}
            </span>
          ))}
          <span aria-hidden className="h-9 w-px bg-white/25" />
          <span className={preview ? "block" : "lw-dock-item"}>
          <Button {...(preview ? {} : { "aria-label": t("hub.settings"), onClick: (e: React.MouseEvent<HTMLButtonElement>) => open?.("settings", originOf(e.currentTarget)) })}
            className="flex h-[min(15cqw,3.75rem)] w-[min(15cqw,3.75rem)] items-center justify-center rounded-[15px] bg-black/30">
            <Settings className="h-1/2 w-1/2 text-white/80" />
          </Button>
          {!preview && <span aria-hidden className="lw-tip">{t("hub.settings")}</span>}
          </span>
        </nav>
      </div>
    </div>
  )
})

export const HubView = memo(function HubView({ prefs, info, song, open, soon, toggle }: Omit<FaceProps, "year" | "time" | "preview">) {
  const locale = useLocale()
  const now = useNow()
  return <HubFace prefs={prefs} info={info} song={song} open={open} soon={soon} toggle={toggle} year={now.getFullYear()} time={timeText(prefs, locale, now)} />
})
