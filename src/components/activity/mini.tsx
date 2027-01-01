"use client"

/* eslint-disable @next/next/no-img-element */
import { memo, useEffect, useState } from "react"
import { useMessages } from "@/components/site/locale"
import { hubMessages } from "@/lib/i18n/areas/activity-hub"
import { colorFor, type Prefs } from "@/lib/activity/prefs"
import { img } from "@/lib/activity/state"
import { Backdrop, Badge, Pixel, THEMES } from "./art"
import { DockIcon, type HubInfo, type Screen } from "./hub"

/**
 * Whether the Activity is minimised, by Discord's layout mode or, failing that, by its size.
 * `size` is the last full size, so the hidden screens can keep their layout and scroll.
 */
export function useMinimised(layout: number) {
  const [small, setSmall] = useState(false)
  const [size, setSize] = useState<{ width: number; height: number } | null>(null)
  useEffect(() => {
    const check = () => {
      const next = Math.max(window.innerWidth, window.innerHeight) <= 360
      setSmall(next)
      if (!next && layout === 0) setSize({ width: window.innerWidth, height: window.innerHeight })
    }
    check()
    window.addEventListener("resize", check)
    return () => window.removeEventListener("resize", check)
  }, [layout])
  // 1 is picture-in-picture, 2 is the tile in the call grid.
  return { mini: layout === 1 || layout === 2 || small, size }
}

interface Props { screen: Screen; info: HubInfo; prefs: Prefs; song: string | null; year: number }

/** One glanceable tile for whatever screen was open. Nothing to tap or scroll. */
export const MiniView = memo(function MiniView({ screen, info, prefs, song, year }: Props) {
  const t = useMessages(hubMessages)
  const art = info.voice ? img(info.artwork) : null
  const playing = info.voice && info.title
  const tile = "overflow-hidden rounded-[22%] shadow-[0_2vmin_6vmin_rgba(0,0,0,.4)]"
  const labelled = (icon: React.ReactNode, label: string | null, sub?: string | null) => (
    <div className="relative flex h-full flex-col items-center justify-center gap-[5vmin] px-[5vmin] text-center">
      {icon}
      {label && <div className="w-full drop-shadow-[0_1px_2px_rgba(0,0,0,.7)]">
        <p className="truncate text-[length:8.5vmin] font-bold leading-tight">{label}</p>
        {sub && <p className="truncate text-[length:7vmin] text-white/60">{sub}</p>}
      </div>}
    </div>
  )

  let body: React.ReactNode
  if (screen === "pets" && info.pets) body = <Pixel kind={info.hasPet ? "room" : "eggs"} className={`absolute inset-0 h-full w-full ${info.hasPet ? "" : "origin-[50%_42%] scale-[1.7]"}`} />
  else if (screen === "wrapped") body = labelled(<Badge year={year} className="h-[56vmin] w-[56vmin]" />, info.recap ? null : t("mini.notLinked"))
  else if (screen === "music") body = labelled(
    art ? <img src={art} alt="" draggable={false} className={`h-[52vmin] w-[52vmin] object-cover ${tile}`} />
      : <span className={`block h-[44vmin] w-[44vmin] ${tile}`}><DockIcon id="music" /></span>,
    !info.voice ? t("mini.outside") : playing ? info.title : t("hub.nothingPlaying"),
    playing ? info.artist : null,
  )
  else body = (
    <div className="relative grid h-full grid-cols-[repeat(2,34vmin)] content-center justify-center gap-[4vmin]">
      {prefs.widgets.filter((w) => w !== "pets" || info.pets).slice(0, 4).map((id) => <span key={id} className={`block h-[34vmin] w-[34vmin] ${tile}`}><DockIcon id={id} /></span>)}
    </div>
  )

  return (
    <div className="absolute inset-0 z-[70] overflow-hidden">
      <Backdrop shape={prefs.shape} color={colorFor(prefs, song)} base={THEMES[prefs.theme].base} className="absolute inset-0 h-full w-full" />
      {body}
    </div>
  )
})
