"use client"

import { Gamepad2, Music2, Radio, Sparkles, Disc3, BookOpenText } from "lucide-react"
import { SectionHeading } from "@/components/site/reveal"
import { Marquee } from "./marquee"

const items = [
  { name: "Spotify", color: "#1db954", icon: Music2, text: ["See what anyone is", "listening to", "with album art and progress."] },
  { name: "Last.fm", color: "#d51007", icon: Radio, text: ["Track", "scrobbles", ", charts, crowns and who knows."] },
  { name: "Roblox", color: "#e2231a", icon: Gamepad2, text: ["Look up", "profiles", ", avatars and badges."] },
  { name: "Lyrics", color: "#ffff64", icon: BookOpenText, text: ["Find the", "lyrics", "of any song or the one playing."] },
  { name: "Music", color: "#9b7fe0", icon: Disc3, text: ["Play from", "search and links", "in any voice channel."] },
  { name: "Builder", color: "#c4b5fd", icon: Sparkles, text: ["Design", "welcome messages", "and embeds on the web."] },
]

export function IntegrationsSection() {
  return (
    <section className="py-24">
      <div className="px-5">
        <SectionHeading
          icon={<Sparkles className="h-5 w-5" />}
          title="*Integrations* with your favorite *platforms*"
          subtitle="Look up, track and play from the services your community already uses."
        />
      </div>
      <Marquee speed={45} className="mt-14">
        {items.map(it => (
          <div
            key={it.name}
            className="relative w-[340px] shrink-0 overflow-hidden rounded-[24px] border border-white/[0.07] bg-white/[0.02] p-6"
            style={{ backgroundImage: `radial-gradient(300px circle at 100% 100%, ${it.color}22, transparent 60%)` }}
          >
            <div className="flex items-center gap-3">
              <span
                className="grid h-12 w-12 place-items-center rounded-xl border"
                style={{ borderColor: `${it.color}66`, background: `${it.color}1f`, color: it.color }}
              >
                <it.icon className="h-5 w-5" />
              </span>
              <span className="text-lg font-medium">{it.name}</span>
            </div>
            <p className="mt-6 text-[15px] leading-relaxed text-white/60">
              {it.text[0]} <span style={{ color: it.color }}>{it.text[1]}</span>
              {it.text[2].startsWith(",") ? "" : " "}
              {it.text[2]}
            </p>
          </div>
        ))}
      </Marquee>
    </section>
  )
}
