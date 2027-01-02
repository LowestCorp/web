"use client"

import { useState, type CSSProperties } from "react"
import { Music2, SkipForward } from "lucide-react"
import { siSpotify } from "simple-icons"
import { useMessages } from "@/components/site/locale"
import { homeMessages } from "@/lib/i18n/areas/home"
import { BentoCard, CardText } from "@/components/kit/card"
import { SectionHead } from "@/components/kit/headings"
import { MorePill } from "./more-pill"

const FILTERS = ["8D", "NIGHTCORE", "BASSBOOST", "VAPORWAVE", "KARAOKE"]
const BARS = 40

function PresetWave() {
  const m = useMessages(homeMessages)
  return (
    <div aria-hidden className="relative mx-auto h-[300px] w-full max-w-[460px] md:h-[380px]">
      <div className="absolute left-[62%] top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(196,181,253,0.15),transparent)]" />
      <div className="absolute inset-x-0 top-1/2 flex -translate-y-1/2 items-center justify-between px-4 [mask-image:linear-gradient(90deg,transparent,black_15%,black_92%,transparent)]">
        {Array.from({ length: BARS }, (_, i) => {
          const after = i > BARS / 2
          return (
            <span
              key={i}
              className="h-bar ui-loop w-[2px] rounded-full"
              style={{
                height: after ? 60 + ((i * 41) % 110) : 20 + ((i * 29) % 80),
                background: after ? "rgba(214,204,255,0.85)" : "rgba(167,139,250,0.45)",
                animationDuration: `${1.6 + (i % 6) * 0.2}s`,
                animationDelay: `${(i % 9) * -0.22}s`,
                "--low": after ? 0.65 : 0.55,
              } as CSSProperties}
            />
          )
        })}
      </div>
      <div className="absolute bottom-[14%] left-1/2 top-[16%] w-px bg-gradient-to-b from-brand-100 via-brand-200 to-brand-100/40 shadow-[0_0_14px_rgba(214,204,255,0.9)]" />
      <div className="absolute inset-x-0 top-[5%] text-center">
        {FILTERS.map((f, i) => (
          <span key={f} className="h-preset ui-loop absolute left-1/2 -translate-x-1/2" style={{ animationDelay: `${i * 2.8}s` }}>
            <span className="rounded-full bg-brand-500/20 px-3 py-1 text-[13px] font-semibold text-brand-100 ring-1 ring-inset ring-brand-300/25">{f}</span>
          </span>
        ))}
      </div>
      <span className="absolute bottom-[5%] left-1/2 -translate-x-1/2 text-[13px] font-semibold text-white/45">{m("music.on")}</span>
    </div>
  )
}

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

const POSITION = [
  { y: -30, scale: 1.03, opacity: 0 },
  { y: 0, scale: 1, opacity: 1 },
  { y: 70, scale: 0.93, opacity: 0.45 },
  { y: 108, scale: 0.86, opacity: 0.25 },
]

function QueueStack() {
  const [i, setI] = useState(0)
  return (
    <div className="relative mx-auto h-[200px] w-[calc(100%-2.5rem)] max-w-[380px] [mask-image:linear-gradient(black_60%,transparent)]">
      {[2, 1, 0, -1].filter(k => i + k >= 0).map(k => {
        const tr = TRACKS[(i + k) % TRACKS.length]
        const p = POSITION[k + 1]
        return (
          <div
            key={i + k}
            className="h-queue h-queue-in absolute inset-x-0 top-0 origin-top rounded-2xl border border-white/[0.09] bg-[#17131f] px-4 py-3.5 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.9)]"
            style={{ transform: `translateY(${p.y}px) scale(${p.scale})`, opacity: p.opacity, zIndex: 10 - k }}
          >
            {k <= 0 && (
              <div className="mb-3 flex items-center justify-between text-[12.5px] text-white/50">
                <span className="tabular-nums">{((i + k) % 24) + 1} / 24</span>
                <span className="grid h-6 w-6 place-items-center rounded-full bg-white/[0.06]">
                  <SkipForward className="h-3 w-3 text-white/70" />
                </span>
              </div>
            )}
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={tr.cover} alt="" width={42} height={42} loading="lazy" className="h-[42px] w-[42px] shrink-0 rounded-md object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] text-white/90">
                  {tr.t} <span className="text-white/45">{tr.a}</span>
                </p>
                <div className="mt-2.5 flex items-center gap-3">
                  <div className="relative h-[3px] flex-1 overflow-hidden rounded-full bg-white/10">
                    {k === 0 && <div className="h-progress ui-loop absolute inset-0 rounded-full bg-brand-200" onAnimationEnd={() => setI(n => n + 1)} />}
                  </div>
                  <span className="font-mono text-[11px] text-white/45">{tr.d}</span>
                </div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

function SpotifyRings() {
  return (
    <div className="relative grid h-[200px] w-full place-items-center overflow-hidden">
      <div className="absolute top-1/2 h-px w-[85%] -translate-y-1/2 bg-gradient-to-r from-transparent via-[#1ed760]/70 to-transparent" />
      {[290, 220, 152].map((s, n) => (
        <span key={s} className="h-breathe ui-loop absolute rounded-full border border-[#1ed760]/[0.16]" style={{ width: s, height: s, animationDelay: `${n * 0.4}s` }} />
      ))}
      <span className="h-ping ui-loop absolute h-24 w-24 rounded-full border border-[#1ed760]/40" />
      <div className="absolute h-44 w-44 rounded-full bg-[radial-gradient(closest-side,rgba(30,215,96,0.28),transparent)]" />
      <div className="relative grid h-[92px] w-[92px] place-items-center rounded-full border border-[#1ed760]/30 bg-[#0b1a10]">
        <svg viewBox="0 0 24 24" className="h-[60px] w-[60px]" fill="#1ed760" role="img" aria-label="Spotify">
          <path d={siSpotify.path} />
        </svg>
      </div>
    </div>
  )
}

export function MusicSection() {
  const m = useMessages(homeMessages)
  return (
    <>
      <SectionHead icon={<Music2 className="h-6 w-6" />} title={m("music.title")} subtitle={m("music.subtitle")} />
      <div className="mx-auto mt-14 grid max-w-[1100px] gap-5 px-4 md:grid-cols-2">
        <BentoCard className="md:row-span-2" cardClassName="flex flex-col justify-between">
          <CardText title={m("music.presets.title")} text={m("music.presets.text")} />
          <PresetWave />
        </BentoCard>
        <BentoCard delay={0.1}>
          <CardText title={m("music.queue.title")} text={m("music.queue.text")} />
          <QueueStack />
        </BentoCard>
        <BentoCard delay={0.15}>
          <CardText title="Spotify" text={m("music.spotify.text")} />
          <SpotifyRings />
        </BentoCard>
      </div>
      <MorePill count="30+" href="/commands?category=music" />
    </>
  )
}
