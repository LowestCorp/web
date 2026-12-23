"use client"

import { useEffect, useRef, useState, type CSSProperties } from "react"
import { useActive } from "./motion"
import { AnimatePresence, motion } from "framer-motion"
import { Music2, SkipForward } from "lucide-react"
import { siSpotify } from "simple-icons"
import { SectionHeading } from "@/components/site/reveal"
import { Card, CardText, MorePill } from "./bits"
import { useMessages } from "@/components/site/locale"
import { homeMessages } from "@/lib/i18n/areas/home"

/** Puntitos que flotan dentro de las tarjetas. */
function Particles({ count = 14, color = "rgba(196,181,253,0.55)" }: { count?: number; color?: string }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const left = (i * 53) % 100
        const top = (i * 37) % 100
        return (
          <span
            key={i}
            className="particle absolute h-[3px] w-[3px] rounded-full"
            style={{ left: `${left}%`, top: `${top}%`, background: color, animationDuration: `${4 + (i % 5)}s`, animationDelay: `${(i % 7) * 0.5}s` }}
          />
        )
      })}
    </>
  )
}

const FILTERS = ["8D", "NIGHTCORE", "BASSBOOST", "VAPORWAVE", "KARAOKE"]

/** Onda de audio con el cabezal del filtro en el medio. */
function PresetWave() {
  const m = useMessages(homeMessages)
  const [f, setF] = useState(0)
  const ref = useRef<HTMLDivElement>(null)
  const running = useActive(ref)
  useEffect(() => {
    if (!running) return
    const t = setInterval(() => setF(v => (v + 1) % FILTERS.length), 2800)
    return () => clearInterval(t)
  }, [running])
  const bars = 44
  return (
    <div ref={ref} className="relative mx-auto mt-6 h-[360px] w-full max-w-[440px]">
      <div className="absolute left-[62%] top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(196,181,253,0.13),transparent)]" />
      <div className="absolute inset-0 [mask-image:radial-gradient(ellipse_at_60%_50%,black_30%,transparent_72%)]">
        <Particles count={18} />
      </div>
      <div className="absolute inset-x-0 top-1/2 flex -translate-y-1/2 items-center justify-between px-2 [mask-image:linear-gradient(90deg,transparent,black_15%,black_92%,transparent)]">
        {Array.from({ length: bars }, (_, i) => {
          const after = i > bars / 2
          const base = after ? 70 + ((i * 41) % 110) : 20 + ((i * 29) % 90)
          return (
            <span
              key={i}
              className="bar w-[2px] rounded-full"
              style={{
                height: base,
                background: after ? "rgba(214,204,255,0.85)" : "rgba(167,139,250,0.45)",
                animationDuration: `${1.6 + (i % 6) * 0.2}s`,
                animationDelay: `${(i % 9) * 0.12}s`,
                "--low": after ? 0.7 : 0.6,
              } as CSSProperties}
            />
          )
        })}
      </div>
      {/* cabezal */}
      <div className="absolute left-1/2 top-[14%] bottom-[14%] w-px bg-gradient-to-b from-brand-100 via-brand-200 to-brand-100/40 shadow-[0_0_14px_rgba(214,204,255,0.9)]" />
      <div className="absolute left-1/2 top-[6%] -translate-x-1/2">
        <AnimatePresence mode="wait">
          <motion.span
            key={FILTERS[f]}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.35 }}
            className="block whitespace-nowrap font-medium text-[15px] text-brand-100"
          >
            {FILTERS[f]}
          </motion.span>
        </AnimatePresence>
      </div>
      <span className="absolute bottom-[5%] left-1/2 -translate-x-1/2 text-[15px] font-medium text-white/45">{m("music.on")}</span>
    </div>
  )
}

// Portadas: Apple Music (iTunes). Mezcla de éxitos latinos y gringos.
const COVER = (path: string) => `https://is1-ssl.mzstatic.com/image/thumb/${path}/160x160bb.jpg`
const TRACKS = [
  { t: "DtMF", a: "Bad Bunny", d: "3:57", cover: COVER("Music211/v4/e7/3d/ca/e73dca71-449b-7c65-bbe6-6d3f1edee4cc/1155852.jpg") },
  { t: "luther", a: "Kendrick Lamar & SZA", d: "2:58", cover: COVER("Music211/v4/50/c2/cc/50c2cc95-3658-9417-0d4b-831abde44ba1/24UM1IM28978.rgb.jpg") },
  { t: "Si Antes Te Hubiera Conocido", a: "KAROL G", d: "3:16", cover: COVER("Music221/v4/a0/60/94/a060947c-54d8-0fad-c558-eed12600224c/24UMGIM62705.rgb.jpg") },
  { t: "Ordinary", a: "Alex Warren", d: "3:07", cover: COVER("Music211/v4/46/78/fb/4678fb84-d19e-f11b-93ff-4dc17660bff8/075679619075.jpg") },
  { t: "Soltera", a: "Shakira", d: "3:35", cover: COVER("Music211/v4/cb/e4/a5/cbe4a5ca-085e-e3ef-eda5-d521ee55bb4b/196872485844.jpg") },
  { t: "Die With A Smile", a: "Lady Gaga & Bruno Mars", d: "4:12", cover: COVER("Music221/v4/11/ae/f2/11aef294-f57c-bab9-c9fc-529162984e62/24UMGIM85348.rgb.jpg") },
  { t: "Manchild", a: "Sabrina Carpenter", d: "3:34", cover: COVER("Music211/v4/1f/60/6e/1f606e12-c37f-4218-5e20-602286429c31/25UMGIM81699.rgb.jpg") },
]

function Art({ src, size }: { src: string; size: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" width={size} height={size} loading="lazy" className="shrink-0 rounded-md object-cover shadow-md" style={{ width: size, height: size }} />
  )
}

/** Cola: la tarjeta de arriba suena y las de atrás esperan su turno. */
function QueueStack() {
  const [i, setI] = useState(0)
  const at = (k: number) => TRACKS[(i + k) % TRACKS.length]
  return (
    <div className="relative mx-auto mt-2 h-[200px] w-full max-w-[380px] [mask-image:linear-gradient(black_60%,transparent)]">
      <AnimatePresence initial={false}>
        {[2, 1, 0].map(k => {
          const tr = at(k)
          return (
            <motion.div
              key={i + k}
              initial={{ opacity: 0, y: 140, scale: 0.8 }}
              animate={{ opacity: k === 0 ? 1 : 0.6 - k * 0.18, y: [0, 70, 108][k], scale: 1 - k * 0.07 }}
              exit={{ opacity: 0, y: -30, scale: 1.04 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              style={{ zIndex: 10 - k }}
              className="absolute inset-x-0 top-0 origin-top rounded-2xl border border-white/[0.09] bg-[#16131e] px-5 py-4 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.9)]"
            >
              {k === 0 && (
                <div className="mb-3 flex items-center justify-between text-[13px] text-white/50">
                  <span>{((i % 24) + 1)} / 24</span>
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-white/[0.06]">
                    <SkipForward className="h-3 w-3 text-white/70" />
                  </span>
                </div>
              )}
              <div className="flex items-center gap-3.5">
                <Art src={tr.cover} size={k === 0 ? 46 : 34} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] text-white/90">
                    {tr.t} <span className="text-white/45">{tr.a}</span>
                  </p>
                  <div className="mt-2.5 flex items-center gap-3">
                    <div className="relative h-[3px] flex-1 rounded-full bg-white/10">
                      {k === 0 && (
                        <div className="track-progress absolute inset-0 rounded-full bg-brand-200" onAnimationEnd={() => setI(n => n + 1)} />
                      )}
                    </div>
                    <span className="font-mono text-[11px] text-white/45">{tr.d}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}

/** Logo de Spotify con anillos que laten. */
function SpotifyRings() {
  return (
    <div className="relative mx-auto mt-2 grid h-[230px] w-full place-items-center overflow-hidden">
      <div className="absolute inset-0">
        <Particles count={12} color="rgba(30,215,96,0.55)" />
      </div>
      <div className="absolute top-1/2 h-px w-[85%] -translate-y-1/2 bg-gradient-to-r from-transparent via-[#1ed760]/70 to-transparent" />
      {[300, 230, 160].map((s, n) => (
        <span
          key={s}
          className="ring-breathe absolute rounded-full border border-[#1ed760]/[0.14]"
          style={{ width: s, height: s, animationDelay: `${n * 0.4}s` }}
        />
      ))}
      <span className="ring-ping absolute h-24 w-24 rounded-full border border-[#1ed760]/40" />
      <div className="absolute h-44 w-44 rounded-full bg-[radial-gradient(closest-side,rgba(30,215,96,0.28),transparent)]" />
      <div className="relative grid h-[92px] w-[92px] place-items-center rounded-full border border-[#1ed760]/30 bg-[#0b1a10]">
        <svg viewBox="0 0 24 24" className="h-[60px] w-[60px]" fill="#1ed760" aria-label="Spotify">
          <path d={siSpotify.path} />
        </svg>
      </div>
    </div>
  )
}

export function MusicSection() {
  const m = useMessages(homeMessages)
  return (
    <section className="mx-auto max-w-5xl px-5 py-24">
      <SectionHeading
        icon={<Music2 className="h-5 w-5" />}
        title={m("music.title")}
        subtitle={m("music.subtitle")}
      />
      <div className="mt-16 grid gap-5 md:grid-cols-2">
        <Card className="md:row-span-2">
          <CardText
            title={m("music.presets.title")}
            text={m("music.presets.text")}
            className="md:px-12 md:pt-12"
          />
          <PresetWave />
        </Card>
        <Card delay={0.1}>
          <CardText title={m("music.queue.title")} text={m("music.queue.text")} />
          <QueueStack />
        </Card>
        <Card delay={0.15}>
          <CardText title="Spotify" text={m("music.spotify.text")} />
          <SpotifyRings />
        </Card>
      </div>
      <MorePill count="30+" href="/commands?category=music" />
    </section>
  )
}
