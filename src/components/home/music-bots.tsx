"use client"

import { ExternalLink, Headphones } from "lucide-react"
import { Reveal, SectionHeading } from "@/components/site/reveal"

const INVITE = (id: string) => `https://discord.com/oauth2/authorize?client_id=${id}&permissions=281474979857408&scope=bot`

export const MUSIC_BOTS = [
  { name: "lowest 2", initial: "2", id: "1584604160379060408", icon: "00561efb58545e34ef89874b032a5b98", invite: INVITE("1584604160379060408") },
  { name: "lowest 3", initial: "3", id: "1584604289395855373", icon: "44bc07a4611bb19a61bffb95ca436cf1", invite: INVITE("1584604289395855373") },
  { name: "lowest 4", initial: "4", id: "1584604389413494876", icon: "22e6bc2349c172832d9721e697872c6e", invite: INVITE("1584604389413494876") },
] as const

// Avatar del bot desde la CDN de Discord (gif si el hash es animado).
const avatar = (b: { id: string; icon: string }) =>
  `https://cdn.discordapp.com/app-icons/${b.id}/${b.icon}.${b.icon.startsWith("a_") ? "gif" : "png"}?size=128`

export function MusicBotsGrid() {
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {MUSIC_BOTS.map((b, i) => (
        <Reveal
          key={b.name}
          delay={i * 0.08}
          className="flex flex-col items-center rounded-[28px] border border-white/[0.08] bg-[#0f0d14] px-6 py-8 text-center transition-colors hover:border-brand-300/25"
        >
          <div className="relative grid h-16 w-16 place-items-center overflow-hidden rounded-full border border-brand-300/25 bg-brand-500/20 font-display text-2xl font-semibold text-brand-100 shadow-[0_0_30px_-8px_rgba(124,92,191,0.8)]">
            {b.initial}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={avatar(b)}
              alt={b.name}
              width={64}
              height={64}
              className="absolute inset-0 h-full w-full object-cover"
              onError={(e) => (e.currentTarget.style.display = "none")}
            />
          </div>
          <p className="mt-4 font-display text-lg font-semibold tracking-tight">{b.name}</p>
          <a
            href={b.invite}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-2 rounded-full border border-brand-300/25 bg-brand-500/25 px-5 py-2 text-sm font-medium transition hover:bg-brand-500/40"
          >
            Invite
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </Reveal>
      ))}
    </div>
  )
}

export const MUSIC_BOTS_TITLE = "*More music*, more channels"
export const MUSIC_BOTS_SUBTITLE =
  "Each extra bot plays in a different voice channel of the same server. Control them from lowest with /play, /music config and /customize. They have no commands of their own."

export function MusicBotsSection() {
  return (
    <section className="mx-auto max-w-5xl px-5 py-24">
      <SectionHeading icon={<Headphones className="h-5 w-5" />} title={MUSIC_BOTS_TITLE} subtitle={MUSIC_BOTS_SUBTITLE} />
      <div className="mt-14">
        <MusicBotsGrid />
      </div>
    </section>
  )
}
