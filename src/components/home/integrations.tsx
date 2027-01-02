"use client"

import { Plug } from "lucide-react"
import { siGenius, siLastdotfm, siRoblox, siSoundcloud, siSpotify, siYoutube } from "simple-icons"
import { useMessages } from "@/components/site/locale"
import { homeMessages } from "@/lib/i18n/areas/home"
import { Marquee } from "@/components/kit/marquee"
import { SectionHead } from "@/components/kit/headings"
import { SpotCard } from "@/components/kit/card"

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
    </SpotCard>
  )
}

export function IntegrationsSection() {
  const m = useMessages(homeMessages)
  return (
    <>
      <SectionHead icon={<Plug className="h-6 w-6" />} title={m("integrations.title")} subtitle={m("integrations.subtitle")} />
      <div className="mt-14 space-y-5">
        {rows.map((row, r) => (
          <Marquee key={r} duration={r ? 62 : 52} reverse={r === 1}>
            {[...row, ...row].map((it, i) => <IntegrationCard key={`${it.name}-${i}`} it={it} />)}
          </Marquee>
        ))}
      </div>
    </>
  )
}
