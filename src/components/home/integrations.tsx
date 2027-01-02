"use client"

import type { CSSProperties } from "react"
import { Plug } from "lucide-react"
import { siGenius, siLastdotfm, siRoblox, siSoundcloud, siSpotify, siYoutube } from "simple-icons"
import { useMessages } from "@/components/site/locale"
import { homeMessages } from "@/lib/i18n/areas/home"
import { Marquee } from "@/components/kit/marquee"
import { SectionHead } from "@/components/kit/headings"
import { SpotCard } from "@/components/kit/card"
import { Reveal } from "@/components/kit/reveal"

type Icon = { path: string; title: string }
type Item = { icon: Icon; name: string; color: string; tint: string; text: Extract<keyof typeof homeMessages.en, `integrations.${string}`> }

const rows: Item[][] = [
  [
    { icon: siLastdotfm, name: "Last.fm", color: "#ff5c50", tint: "#d51007", text: "integrations.lastfm" },
    { icon: siSpotify, name: "Spotify", color: "#1ed760", tint: "#1db954", text: "integrations.spotify" },
    { icon: siYoutube, name: "YouTube", color: "#ff5f57", tint: "#ff0000", text: "integrations.youtube" },
  ],
  [
    { icon: siSoundcloud, name: "SoundCloud", color: "#ff8a45", tint: "#ff5500", text: "integrations.soundcloud" },
    { icon: siRoblox, name: "Roblox", color: "#c9c2ff", tint: "#8f7cff", text: "integrations.roblox" },
    { icon: siGenius, name: "Lyrics", color: "#fff36b", tint: "#e8e04a", text: "integrations.lyrics" },
  ],
]

const LYRIC = [78, 56, 66]

function Live({ name, color }: { name: string; color: string }) {
  const bar = (i: number, h: number, speed = 0.9) => (
    <span key={i} className="h-eq ui-loop flex-1 rounded-sm" style={{ height: `${h}%`, background: color, animationDuration: `${speed + (i % 5) * 0.14}s`, animationDelay: `${(i % 7) * -0.23}s` }} />
  )
  const track = "relative h-1.5 overflow-hidden rounded-full bg-white/10"
  return (
    <div aria-hidden className="mt-5 h-10">
      {name === "Last.fm" && (
        <div className="grid h-full content-between">
          {[92, 66, 44].map((w, i) => (
            <span key={w} className={track}>
              <span className="h-grow ui-loop absolute inset-0 origin-left rounded-full" style={{ background: color, "--to": w / 100, animationDelay: `${i * 0.3}s` } as CSSProperties} />
            </span>
          ))}
        </div>
      )}
      {name === "Spotify" && <div className="flex h-full items-end gap-1">{Array.from({ length: 28 }, (_, i) => bar(i, 40 + ((i * 37) % 60)))}</div>}
      {name === "YouTube" && (
        <div className="flex h-full items-center gap-3">
          <span className="h-breathe ui-loop grid h-8 w-8 shrink-0 place-items-center rounded-full" style={{ background: color }}>
            <span className="ml-0.5 border-y-[6px] border-l-[10px] border-y-transparent border-l-white" />
          </span>
          <span className={`${track} flex-1`}>
            <span className="h-grow-line ui-loop absolute inset-0 origin-left rounded-full" style={{ background: color }} />
          </span>
        </div>
      )}
      {name === "SoundCloud" && (
        <div className="relative h-full overflow-hidden">
          <div className="flex h-full items-center gap-[3px] opacity-40">{Array.from({ length: 48 }, (_, i) => <span key={i} className="flex-1 rounded-sm bg-white" style={{ height: `${25 + ((i * 53) % 75)}%` }} />)}</div>
          <span className="h-playhead ui-loop absolute inset-0">
            <span className="absolute inset-y-0 left-0 w-[2px] shadow-[0_0_14px_3px] " style={{ background: color, color }} />
          </span>
        </div>
      )}
      {name === "Roblox" && (
        <div className="flex h-full items-end gap-3 pl-1">
          {[0, 1, 2, 3, 4, 5].map(i => (
            <span key={i} className="h-hop ui-loop h-6 w-6 rotate-6 rounded-[5px] border-2" style={{ borderColor: color, animationDelay: `${i * 0.18}s` }} />
          ))}
        </div>
      )}
      {name === "Lyrics" && (
        <div className="grid h-full content-between">
          {LYRIC.map((w, i) => (
            <span key={w} className="relative h-2 rounded-full bg-white/10" style={{ width: `${w}%` }}>
              <span className="h-sing ui-loop absolute inset-0 origin-left rounded-full" style={{ background: color, animationDelay: `${i * 1.5}s` }} />
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

function IntegrationCard({ it }: { it: Item }) {
  const m = useMessages(homeMessages)
  return (
    <SpotCard
      className="w-[min(80vw,420px)] shrink-0 self-stretch p-7 md:p-8"
      style={{ backgroundImage: `radial-gradient(90% 85% at 50% 108%, ${it.tint}38, transparent 70%), linear-gradient(180deg, #14111d, #0b0910)` }}
    >
      <div className="flex items-center gap-4">
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl" style={{ background: `${it.tint}24`, boxShadow: `inset 0 0 0 1px ${it.tint}66, 0 0 30px -8px ${it.tint}` }}>
          <svg viewBox="0 0 24 24" className="h-7 w-7" fill={it.color} aria-hidden>
            <path d={it.icon.path} />
          </svg>
        </span>
        <h3 className="font-display text-[22px] font-semibold tracking-tight">{it.name === "Lyrics" ? m("integrations.lyricsName") : it.name}</h3>
      </div>
      <p className="mt-6 text-[15.5px] leading-[1.75] text-white/75">
        {m(it.text).split(/(\*[^*]+\*)/g).map((part, i) =>
          part.startsWith("*") ? (
            <span key={i} className="font-semibold" style={{ color: it.color }}>{part.slice(1, -1)}</span>
          ) : (
            <span key={i}>{part}</span>
          ),
        )}
      </p>
      <Live name={it.name} color={it.color} />
    </SpotCard>
  )
}

export function IntegrationsSection() {
  const m = useMessages(homeMessages)
  return (
    <>
      <SectionHead icon={<Plug className="h-6 w-6" />} title={m("integrations.title")} subtitle={m("integrations.subtitle")} />
      <Reveal className="mt-14 space-y-5">
        {rows.map((row, r) => (
          <Marquee key={r} duration={r ? 62 : 52} reverse={r === 1}>
            {[...row, ...row].map((it, i) => <IntegrationCard key={`${it.name}-${i}`} it={it} />)}
          </Marquee>
        ))}
      </Reveal>
    </>
  )
}
