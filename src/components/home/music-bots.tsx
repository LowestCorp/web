"use client"

import { ExternalLink, Headphones } from "lucide-react"
import { useMessages, useT } from "@/components/site/locale"
import { musicBotsMessages } from "@/lib/i18n/areas/music-bots"
import { BentoCard } from "@/components/kit/card"
import { SectionHead } from "@/components/kit/headings"
import { PillButton } from "@/components/kit/button"

const INVITE = (id: string) => `https://discord.com/oauth2/authorize?client_id=${id}&permissions=281474979857408&scope=bot`

export const MUSIC_BOTS = [
  { name: "lowest 2", initial: "2", id: "1584604160379060408", icon: "a_aa710b0f9f4c8f4b758ebed64346c4b7", banner: "a_0addaf4dace6df7efdeb5ba1f2388b04", invite: INVITE("1584604160379060408") },
  { name: "lowest 3", initial: "3", id: "1584604289395855373", icon: "a_59845b1de598bb74b292086717b8b409", banner: "a_99ea1065343c57ee86353dff1791d74f", invite: INVITE("1584604289395855373") },
  { name: "lowest 4", initial: "4", id: "1584604389413494876", icon: "a_f36a40510acbcb737ec28ff53f07a325", banner: "a_46868c3fdfea91a776ed43357abad140", invite: INVITE("1584604389413494876") },
] as const

const avatar = (b: { id: string; icon: string }) =>
  `https://cdn.discordapp.com/avatars/${b.id}/${b.icon}.${b.icon.startsWith("a_") ? "gif" : "png"}?size=128`

const banner = (b: { id: string; banner: string }) =>
  `https://cdn.discordapp.com/banners/${b.id}/${b.banner}.${b.banner.startsWith("a_") ? "gif" : "png"}?size=480`

export function MusicBotsGrid() {
  const t = useT()
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {MUSIC_BOTS.map((b, i) => (
        <BentoCard key={b.name} delay={i * 0.08} cardClassName="flex flex-col items-center px-6 pb-8 pt-20 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={banner(b)} alt="" loading="lazy" className="absolute inset-x-0 top-0 -z-10 h-28 w-full object-cover" onError={e => (e.currentTarget.style.display = "none")} />
          <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-28 bg-gradient-to-b from-transparent to-[#13101b]" />
          <div className="relative">
          <span aria-hidden className="h-disc ui-loop absolute -inset-4 rounded-full" style={{ animationDelay: `${i * -1.1}s` }} />
          <div className="relative grid h-[72px] w-[72px] place-items-center overflow-hidden rounded-full bg-[#241a42] font-display text-2xl font-semibold text-brand-100 ring-4 ring-[#13101b]">
            {b.initial}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={avatar(b)} alt={b.name} width={72} height={72} loading="lazy" className="absolute inset-0 h-full w-full object-cover" onError={e => (e.currentTarget.style.display = "none")} />
          </div>
          </div>
          <div aria-hidden className="mt-7 flex h-5 items-end gap-1">
            {Array.from({ length: 13 }, (_, b) => <span key={b} className="h-eq ui-loop h-full w-1 rounded-sm bg-brand-300/70" style={{ animationDuration: `${0.65 + ((b + i) % 5) * 0.18}s`, animationDelay: `${((b * 3 + i) % 7) * -0.21}s` }} />)}
          </div>
          <p className="mt-2 font-display text-lg font-semibold tracking-tight">{b.name}</p>
          <PillButton variant="glass" size="sm" href={b.invite} className="mt-5">
            {t("common.invite")}
            <ExternalLink className="h-3.5 w-3.5" />
          </PillButton>
        </BentoCard>
      ))}
    </div>
  )
}

export function MusicBotsSection() {
  const m = useMessages(musicBotsMessages)
  return (
    <section className="mx-auto max-w-[1100px] px-4">
      <SectionHead icon={<Headphones className="h-6 w-6" />} title={m("bots.title")} subtitle={m("bots.subtitle")} />
      <div className="mt-12">
        <MusicBotsGrid />
      </div>
    </section>
  )
}
