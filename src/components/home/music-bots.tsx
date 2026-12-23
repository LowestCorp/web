"use client"

import { ExternalLink, Headphones } from "lucide-react"
import { Reveal, SectionHeading } from "@/components/site/reveal"

const INVITE = (id: string) => `https://discord.com/oauth2/authorize?client_id=${id}&permissions=281474979857408&scope=bot`

export const MUSIC_BOTS = [
  { name: "lowest 2", initial: "2", id: "1584604160379060408", icon: "a_aa710b0f9f4c8f4b758ebed64346c4b7", banner: "a_0addaf4dace6df7efdeb5ba1f2388b04", invite: INVITE("1584604160379060408") },
  { name: "lowest 3", initial: "3", id: "1584604289395855373", icon: "a_59845b1de598bb74b292086717b8b409", banner: "a_99ea1065343c57ee86353dff1791d74f", invite: INVITE("1584604289395855373") },
  { name: "lowest 4", initial: "4", id: "1584604389413494876", icon: "a_f36a40510acbcb737ec28ff53f07a325", banner: "a_46868c3fdfea91a776ed43357abad140", invite: INVITE("1584604389413494876") },
] as const

// Avatar del bot desde la CDN de Discord (gif si el hash es animado).
const avatar = (b: { id: string; icon: string }) =>
  `https://cdn.discordapp.com/avatars/${b.id}/${b.icon}.${b.icon.startsWith("a_") ? "gif" : "png"}?size=128`

const banner = (b: { id: string; banner: string }) =>
  `https://cdn.discordapp.com/banners/${b.id}/${b.banner}.${b.banner.startsWith("a_") ? "gif" : "png"}?size=480`

export function MusicBotsGrid() {
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {MUSIC_BOTS.map((b, i) => (
        <Reveal
          key={b.name}
          delay={i * 0.08}
          className="lift flex flex-col items-center overflow-hidden rounded-[28px] border border-white/[0.08] bg-[#0f0d14] px-6 pb-8 pt-24 text-center transition-colors hover:border-brand-300/25"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={banner(b)}
            alt=""
            className="absolute inset-x-0 top-0 h-28 w-full object-cover"
            onError={(e) => (e.currentTarget.style.display = "none")}
          />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-transparent to-[#0f0d14]" />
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
            className="shine mt-5 inline-flex items-center gap-2 rounded-full border border-brand-300/25 bg-brand-500/25 px-5 py-2 text-sm font-medium transition hover:bg-brand-500/40"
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
