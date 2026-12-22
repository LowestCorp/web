"use client"

import { Plug } from "lucide-react"
import { siGenius, siLastdotfm, siRoblox, siSoundcloud, siSpotify, siYoutube } from "simple-icons"
import { SectionHeading } from "@/components/site/reveal"
import { Marquee } from "./marquee"

type Icon = { path: string; title: string }

/** Texto con *partes* resaltadas en el color de la plataforma. */
const items: { icon: Icon; name: string; color: string; glow: string; tile: string; text: string }[] = [
  {
    icon: siLastdotfm,
    name: "Last.fm",
    color: "#ff4b3e",
    glow: "#d51007",
    tile: "#d51007",
    text: "View your *current track* and *recent tracks.* Search *artists* and *profiles.* Track leaderboards and *15+* more.",
  },
  {
    icon: siSpotify,
    name: "Spotify",
    color: "#1ed760",
    glow: "#1db954",
    tile: "#1db954",
    text: "See what anyone is *listening to.* Play *Spotify links* in any *Voice Channel.*",
  },
  {
    icon: siYoutube,
    name: "YouTube",
    color: "#ff4e45",
    glow: "#ff0000",
    tile: "#ff0000",
    text: "Search and play *Songs,* *Playlists* and *Live streams.* Autoplay similar tracks.",
  },
  {
    icon: siSoundcloud,
    name: "SoundCloud",
    color: "#ff7a2e",
    glow: "#ff5500",
    tile: "#ff5500",
    text: "Search *Songs.* Play *Tracks* and *Sets* in any voice channel.",
  },
  {
    icon: siRoblox,
    name: "Roblox",
    color: "#c9c2ff",
    glow: "#7c5cbf",
    tile: "#ffffff",
    text: "Search *Profiles.* View *Avatars,* *Badges* and *Previous names.*",
  },
  {
    icon: siGenius,
    name: "Lyrics",
    color: "#fff36b",
    glow: "#ffff64",
    tile: "#ffff64",
    text: "Find the *lyrics* of any song or the *one playing* right now.",
  },
]

function Brand({ icon, tile }: { icon: Icon; tile: string }) {
  const light = tile.toLowerCase() === "#ffffff" || tile.toLowerCase() === "#ffff64"
  return (
    <span
      className="grid h-12 w-12 shrink-0 place-items-center rounded-[14px] p-[3px]"
      style={{ background: `linear-gradient(180deg, ${tile}66, ${tile}22)`, boxShadow: `0 0 0 1px ${tile}55 inset` }}
    >
      <span className="grid h-full w-full place-items-center rounded-[11px]" style={{ background: light ? "#151318" : `${tile}26` }}>
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill={light ? tile : "#fff"} aria-label={icon.title}>
          <path d={icon.path} />
        </svg>
      </span>
    </span>
  )
}

export function IntegrationsSection() {
  return (
    <section className="py-24">
      <div className="px-5">
        <SectionHeading
          icon={<Plug className="h-5 w-5" />}
          title="*Integrations* with your favorite *Platforms*"
          subtitle="Effortlessly look up, track, search and play from the platforms your community already uses."
        />
      </div>
      <Marquee speed={110} className="mt-14">
        {items.map(it => (
          <div
            key={it.name}
            className="relative h-[216px] w-[400px] shrink-0 overflow-hidden rounded-[28px] border border-white/[0.07] bg-[#121016] p-7"
            style={{
              backgroundImage: `radial-gradient(260px circle at 85% 95%, ${it.glow}30, transparent 65%), radial-gradient(220px circle at 70% 10%, ${it.glow}14, transparent 70%)`,
            }}
          >
            <div className="flex items-center gap-4">
              <Brand icon={it.icon} tile={it.tile} />
              <span className="text-[19px] font-medium">{it.name}</span>
            </div>
            <p className="mt-8 text-[15.5px] leading-[1.7] text-white/85">
              {it.text.split(/(\*[^*]+\*)/g).map((part, i) =>
                part.startsWith("*") ? (
                  <span key={i} style={{ color: it.color }}>
                    {part.slice(1, -1)}
                  </span>
                ) : (
                  <span key={i}>{part}</span>
                ),
              )}
            </p>
          </div>
        ))}
      </Marquee>
    </section>
  )
}
