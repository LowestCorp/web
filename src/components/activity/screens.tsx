"use client"

import { memo, useEffect, useRef, useState } from "react"
import { ChevronLeft, Copy, Check } from "lucide-react"
import type { ActivityApi } from "@/lib/activity/use-activity"
import { useLocale, useMessages } from "@/components/site/locale"
import { hubMessages } from "@/lib/i18n/areas/activity-hub"
import { play } from "@/lib/activity/sounds"
import { Badge, Pixel, THEMES, type ThemeId, recapYear } from "./art"
import { Cover, chip } from "./parts"
import { Logo } from "./brand"

interface ViewProps { load: ActivityApi["load"]; active: boolean; onBack: () => void }

/** Copies a command; Discord's frame may refuse the clipboard API, so there is a fallback. */
function Command({ text, className }: { text: string; className: string }) {
  const t = useMessages(hubMessages)
  const [done, setDone] = useState(false)
  useEffect(() => {
    if (!done) return
    const timer = setTimeout(() => setDone(false), 1600)
    return () => clearTimeout(timer)
  }, [done])
  const copy = async () => {
    try { await navigator.clipboard.writeText(text) } catch {
      const box = document.createElement("textarea")
      box.value = text
      document.body.appendChild(box)
      box.select()
      const ok = document.execCommand("copy")
      box.remove()
      if (!ok) return
    }
    play("copy")
    setDone(true)
  }
  return (
    <button onClick={copy} className={className}>
      <span>{done ? t("copied") : text}</span>{done ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4 opacity-50" />}
    </button>
  )
}

const HubButton = ({ onClick, label }: { onClick: () => void; label: string }) => (
  <button onClick={onClick} className="inline-flex h-11 items-center gap-1 rounded-full bg-white/[.08] pl-2.5 pr-4 text-sm font-medium"><ChevronLeft className="h-4 w-4" />{label}</button>
)

interface Wrapped {
  plays: number; minutes: number; requested: number; songCount: number; artistCount: number
  songs: { title: string; artist: string; artwork: string | null; plays: number }[]
  artists: { name: string; artwork: string | null; plays: number }[]
  times: number[]
  lastfm?: boolean
  external?: boolean
}

const mostCommon = (list: number[]) => {
  const counts = new Map<number, number>()
  for (const v of list) counts.set(v, (counts.get(v) ?? 0) + 1)
  return [...counts].sort((a, b) => b[1] - a[1])[0]?.[0]
}

function savedTheme(): ThemeId {
  try {
    const v = localStorage.getItem("lowest.wrapped")
    return v && v in THEMES ? v as ThemeId : "dusk"
  } catch { return "dusk" }
}

export const WrappedView = memo(function WrappedView({ load, active, onBack }: ViewProps) {
  const t = useMessages(hubMessages)
  const locale = useLocale()
  const [data, setData] = useState<Wrapped | null | undefined>(undefined)
  const [theme, setTheme] = useState(savedTheme)
  const [checking, setChecking] = useState(false)
  const opened = useRef(false)
  const refetch = () => {
    setChecking(true)
    load<Wrapped>("wrapped").then((next) => { setData(next); setChecking(false) })
  }
  // Loaded ahead of the first opening, then refreshed on each one.
  useEffect(() => {
    if (!active && opened.current) return
    opened.current = true
    load<Wrapped>("wrapped").then(setData)
  }, [load, active])
  const pickTheme = (id: ThemeId) => {
    setTheme(id)
    try { localStorage.setItem("lowest.wrapped", id) } catch {}
  }
  const year = recapYear()
  const card = "rounded-3xl p-5 shadow-xl"
  const style = { background: `linear-gradient(160deg, ${THEMES[theme].tint}, ${THEMES[theme].base})` }
  const hour = data ? mostCommon(data.times.map((ms) => new Date(ms).getHours())) : undefined
  const day = data ? mostCommon(data.times.map((ms) => new Date(ms).getDay())) : undefined
  // 2023-01-01 was a Sunday.
  const dayName = day === undefined ? "" : new Date(2023, 0, 1 + day).toLocaleDateString(locale, { weekday: "long" })
  const stats = data && (data.plays > 0 || data.external)

  return (
    <div className="h-full overflow-y-auto bg-[radial-gradient(120%_70%_at_28%_16%,#2b1c52_0%,#19112e_46%,#0f0d14_100%)] px-4 pb-[calc(var(--bottom,0px)+1.5rem)] pt-[calc(var(--top,0px)+0.5rem)]">
      <div className="mx-auto flex min-h-full max-w-lg flex-col">
        <div className="flex items-center gap-3"><HubButton onClick={onBack} label={t("top.hub")} /><h1 className="text-xl font-bold">{t("wrapped.title")}</h1></div>

        {!stats && (
          <div className="flex flex-1 flex-col items-center justify-center py-6 text-center">
            <Badge year={year} className="h-auto w-[min(62vw,16rem)] rounded-[2rem] shadow-[0_18px_40px_rgba(0,0,0,.4)]" />
            {data?.lastfm ? <p className="mt-5 max-w-xs text-[15px] text-white/70">{t("wrapped.empty")}</p> : <>
              <h2 className="mt-5 text-[26px] font-bold">{t("wrapped.connect")}</h2>
              <p className="mt-2 max-w-xs text-[15px] text-white/70">{t("wrapped.connectText")}</p>
              <Command text="/lastfm account login" className="mt-4 inline-flex h-12 items-center gap-3 rounded-2xl border border-white/15 bg-black/30 px-5 font-mono text-[15px]" />
              <p className="mt-1.5 text-xs text-white/40">{t("wrapped.connectHint")}</p>
            </>}
            <button onClick={refetch} disabled={checking} className="mt-4 h-12 rounded-full bg-white/15 px-6 text-[15px] font-semibold disabled:opacity-50">{t("join.check")}</button>
          </div>
        )}

        {data && stats && <div className="lw-in mt-4 space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">{t("wrapped.theme")}
            {(Object.keys(THEMES) as ThemeId[]).map((id) => <button key={id} className={chip(theme === id)} onClick={() => pickTheme(id)}>{THEMES[id].name}</button>)}
          </div>
          <p className="text-xs text-white/50">{data.external ? t("wrapped.fromLastfm") : t("wrapped.text", { count: data.plays })}</p>
          {!data.external && (
            <div className={card} style={style}>
              <Logo className="float-right h-10 w-10" />
              <p className="text-5xl font-black">{data.minutes}</p><p className="text-white/70">{t("wrapped.minutes")}</p>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                {([[data.songCount, "wrapped.songs"], [data.artistCount, "wrapped.artists"], [data.requested, "wrapped.requested"]] as const).map(([v, k]) => (
                  <div key={k}><p className="text-2xl font-bold">{v}</p><p className="text-[11px] text-white/60">{t(k)}</p></div>
                ))}
              </div>
            </div>
          )}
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
          {!data.external && <div className="grid grid-cols-2 gap-3">
            <div className={card} style={style}><p className="text-xs text-white/60">{t("wrapped.peakHour")}</p><p className="text-3xl font-bold">{hour}:00</p></div>
            <div className={card} style={style}><p className="text-xs text-white/60">{t("wrapped.peakDay")}</p><p className="text-3xl font-bold capitalize">{dayName}</p></div>
          </div>}
        </div>}
      </div>
    </div>
  )
})

/* ---------- Pets ---------- */

/** Text painted small and hard-edged, then scaled up, so it reads as a bitmap font. */
function PixelText({ text, size = 12, width = 150, color = "#fff4d6", className = "" }: { text: string; size?: number; width?: number; color?: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current, g = canvas?.getContext("2d", { willReadFrequently: true })
    if (!canvas || !g) return
    const font = `bold ${size}px ui-monospace, Menlo, Consolas, monospace`
    g.font = font
    const lines: string[] = [""]
    for (const word of text.split(" ")) {
      const next = lines[lines.length - 1] ? `${lines[lines.length - 1]} ${word}` : word
      if (g.measureText(next).width > width - 4 && lines[lines.length - 1]) lines.push(word)
      else lines[lines.length - 1] = next
    }
    const step = Math.round(size * 1.15)
    canvas.width = width
    canvas.height = lines.length * step + 3
    g.font = font
    g.textAlign = "center"
    g.textBaseline = "top"
    g.fillStyle = color
    lines.forEach((line, i) => g.fillText(line, width / 2, i * step))
    const image = g.getImageData(0, 0, canvas.width, canvas.height)
    for (let i = 3; i < image.data.length; i += 4) image.data[i] = image.data[i] > 100 ? 255 : 0
    g.putImageData(image, 0, 0)
    // A one pixel drop shadow.
    g.globalCompositeOperation = "destination-over"
    const copy = document.createElement("canvas")
    copy.width = canvas.width
    copy.height = canvas.height
    copy.getContext("2d")!.putImageData(image, 0, 0)
    g.filter = "brightness(0)"
    g.drawImage(copy, 1, 1)
  }, [text, size, width, color])
  return <canvas ref={ref} role="img" aria-label={text} className={`mx-auto block w-full ${className}`} style={{ imageRendering: "pixelated" }} />
}

/** Blocks that dissolve to reveal the scene: one pixel of a tiny canvas per block. */
function Dissolve({ run }: { run: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const g = ref.current?.getContext("2d")
    if (!g || !run || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    g.fillStyle = "#171338"
    g.fillRect(0, 0, 8, 14)
    let frame = 0, cleared = 0, start = 0
    const step = (time: number) => {
      start ||= time
      for (const until = Math.min(112, Math.floor((time - start) / 3)); cleared < until; cleared++) {
        const i = (cleared * 37) % 112
        g.clearRect(i % 8, Math.floor(i / 8), 1, 1)
      }
      if (cleared < 112) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [run])
  return <canvas ref={ref} width={8} height={14} aria-hidden className="pointer-events-none absolute inset-0 z-20 h-full w-full" style={{ imageRendering: "pixelated" }} />
}

interface Pet { name: string; species: string; bond: number; xp: number; level: number; food: number; clean: number; energy: number; joy: number; tricks: string[] }

const pixelButton = "inline-flex h-11 items-center gap-2 border-2 border-[#8c82b8] bg-[#3a3260] px-3 font-mono text-[15px] font-bold shadow-[0_4px_0_#17122e]"

export const PetsView = memo(function PetsView({ load, active, onBack }: ViewProps) {
  const t = useMessages(hubMessages)
  const [data, setData] = useState<{ enabled: boolean; pet: Pet | null } | null | undefined>(undefined)
  const [room, setRoom] = useState(false)
  const [run, setRun] = useState(0)
  const opened = useRef(false)
  useEffect(() => {
    if (!active && opened.current) return
    opened.current = true
    if (active) setRun((n) => n + 1)
    load<{ enabled: boolean; pet: Pet | null }>("pets").then(setData)
  }, [load, active])
  const pet = data?.pet
  const flip = () => { setRoom((v) => !v); setRun((n) => n + 1) }
  return (
    <div className="relative h-full overflow-hidden bg-[#171338]">
      <Pixel kind={room || pet ? "room" : "eggs"} className="absolute inset-0 h-full w-full" />
      <div className="relative flex h-full flex-col overflow-y-auto px-3 pb-[calc(var(--bottom,0px)+1rem)] pt-[calc(var(--top,0px)+0.5rem)]">
        <div className="flex items-center justify-between">
          {pet ? <span className="w-20" /> : <button onClick={flip} className={pixelButton}>{t(room ? "pets.eggs" : "pets.room")}</button>}
          <button onClick={onBack} className={pixelButton}><Logo className="h-5 w-5" />{t("top.hub")}</button>
          <span className="w-20" />
        </div>
        {data && !data.enabled && <p className="m-auto rounded-xl bg-black/60 p-4 text-center font-mono">{t("pets.disabled")}</p>}
        {data?.enabled !== false && !pet && (
          <div className="absolute inset-x-6 top-[55%] mx-auto max-w-sm text-center md:top-[60%]">
            <PixelText text={room ? t("pets.roomTitle") : t("pets.first")} size={14} width={170} />
            <PixelText text={room ? t("pets.roomText") : t("pets.firstText")} size={10} width={200} color="#dcd6f5" className="mt-2" />
            <Command text="/eco pets" className={`mt-4 ${pixelButton} h-12 justify-center px-8`} />
          </div>
        )}
        {pet && (
          <div className="mx-auto mt-auto w-full max-w-sm rounded-3xl border border-white/10 bg-[#171221]/90 p-5">
            <p className="text-center text-2xl font-bold">{pet.name}</p>
            <p className="text-center text-xs text-white/60">{t("pets.level", { level: pet.level })} · XP {pet.xp} · {t("pets.bond")} {pet.bond}</p>
            {(["food", "clean", "energy", "joy"] as const).map((k) => (
              <div key={k} className="mt-2">
                <p className="flex justify-between text-xs"><span>{t(`pets.${k}`)}</span><span>{pet[k]}</span></p>
                <div className="h-2 overflow-hidden rounded-full bg-white/10"><div className="h-2 w-full origin-left rounded-full bg-[var(--accent)]" style={{ transform: `scaleX(${pet[k] / 100})` }} /></div>
              </div>
            ))}
            {pet.tricks.length > 0 && <p className="mt-3 text-xs text-white/60">{t("pets.tricks")}: {pet.tricks.join(", ")}</p>}
            <p className="mt-3 text-xs text-white/50">{t("pets.care")}</p>
          </div>
        )}
      </div>
      <Dissolve run={run} />
    </div>
  )
})
