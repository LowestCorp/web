"use client"

import {
  ArrowRight, BarChart3, Gem, Gift, Globe, Headphones, Image as ImageIcon, MessageSquareReply, ScrollText,
  ShieldCheck, Smile, Star, Terminal, Ticket, Volume2,
} from "lucide-react"
import { useT } from "@/components/site/locale"
import { Reveal } from "@/components/kit/reveal"
import { BentoCard } from "@/components/kit/card"
import { PillButton } from "@/components/kit/button"
import { Odometer } from "./odometer"
import { Marquee } from "@/components/kit/marquee"

// Each icon moves its own way (classes in home.css).
const features = [
  { icon: Globe, move: "h-i-turn" },
  { icon: Volume2, move: "h-i-beat" },
  { icon: BarChart3, move: "h-i-rise" },
  { icon: Gift, move: "h-i-shake" },
  { icon: Smile, move: "h-i-wiggle" },
  { icon: Gem, move: "h-i-flip" },
  { icon: Star, move: "h-i-spin" },
  { icon: MessageSquareReply, move: "h-i-nudge" },
  { icon: Ticket, move: "h-i-tilt" },
  { icon: Headphones, move: "h-i-nod" },
  { icon: ShieldCheck, move: "h-i-beat" },
  { icon: ScrollText, move: "h-i-rise" },
]

// Arc of medallions, biggest in the middle.
const arc = [ImageIcon, ScrollText, MessageSquareReply, Gift, Star, Headphones, Smile]

function Arc() {
  return (
    <div aria-hidden className="flex items-start justify-center gap-2 sm:gap-4">
      {arc.map((Icon, i) => {
        const far = Math.abs(i - 3)
        return (
          <span
            key={i}
            className="ui-hairline h-float ui-loop grid shrink-0 place-items-center rounded-full bg-gradient-to-b from-brand-400/30 to-brand-900/30 text-brand-100 shadow-[0_0_40px_-12px_rgba(155,127,224,0.9)]"
            style={{
              width: `clamp(${44 - far * 7}px, ${11 - far * 1.7}vw, ${104 - far * 16}px)`,
              aspectRatio: "1",
              marginTop: `calc(${far * far} * clamp(5px, 1vw, 11px))`,
              opacity: 1 - far * 0.18,
              animationDelay: `${far * -1.4}s`,
            }}
          >
            <Icon className="h-[40%] w-[40%]" strokeWidth={1.6} />
          </span>
        )
      })}
    </div>
  )
}

export function FeaturesSection() {
  const t = useT()
  return (
    <>
      <Reveal className="flex flex-col items-center px-4 text-center">
        <Arc />
        <h2 className="mt-8 font-display text-[36px] font-semibold leading-[1.08] tracking-[-0.03em] md:text-[56px]">
          <span className="ui-title">{t("features.more")}</span> <span className="ui-accent">{t("features.word")}</span>
        </h2>
        <p className="mt-4 max-w-xl text-balance text-[15.5px] leading-relaxed text-white/55 md:text-[17px]">{t("features.lead")}</p>
      </Reveal>

      <div className="mx-auto mt-14 grid max-w-[1100px] grid-cols-2 gap-3 px-4 md:gap-5 lg:grid-cols-4">
        {features.map(({ icon: Icon, move }, i) => (
          <BentoCard key={i} delay={(i % 4) * 0.06} cardClassName="!rounded-[24px] p-4 md:!rounded-[32px] md:p-7">
            <span className="relative grid h-11 w-11 place-items-center rounded-xl bg-brand-500/15 text-brand-200 ring-1 ring-inset ring-brand-300/20">
              <span aria-hidden className="h-halo ui-loop absolute inset-0 rounded-xl border border-brand-300/60" style={{ animationDelay: `${i * 0.5}s` }} />
              <Icon className={`h-5 w-5 ui-loop ${move}`} style={{ animationDelay: `${(i % 4) * -0.6}s` }} />
            </span>
            <h3 className="mt-5 font-display text-[16px] font-semibold tracking-tight md:text-[19px]">{t(`features.${i}.title`)}</h3>
            <p className="mt-2 text-[13px] leading-relaxed text-white/50 md:text-[14px]">{t(`features.${i}.text`)}</p>
          </BentoCard>
        ))}
      </div>
    </>
  )
}

// Public commands only, as listed on /commands.
const TICKER = [
  [",ban", ",play", ",antinuke", ",voicemaster", ",snipe", ",lastfm", ",starboard", ",rank", ",honeypot", ",giveaways"],
  [",welcome", ",jail", ",lyrics", ",antiraid", ",autorole", ",tickets", ",weather", ",marry", ",filter", ",purge"],
]

export function CommandsDivider({ total }: { total: string }) {
  const t = useT()
  return (
    <Reveal className="mt-20 flex flex-col items-center px-5 text-center">
      <p className="font-display text-xl font-medium text-white/60">{t("features.over")}</p>
      <p className="ui-accent font-display text-[clamp(72px,16vw,150px)] font-bold leading-[1.02] tracking-[-0.05em] tabular-nums">
        <Odometer value={parseInt(total, 10)} className="text-brand-200" /><span>+</span>
      </p>
      <p className="font-display text-xl font-medium text-white/60">{t("nav.commands")}</p>
      <div aria-hidden className="mt-8 w-full max-w-[900px] space-y-3">
        {TICKER.map((row, r) => (
          <Marquee key={r} duration={r ? 38 : 30} gap={12} reverse={r === 1}>
            {row.map(c => <span key={c} translate="no" className="rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 font-mono text-[13px] text-white/70">{c}</span>)}
          </Marquee>
        ))}
      </div>
      <PillButton variant="glass" href="/commands" className="group mt-8">
        <Terminal className="h-4 w-4 text-brand-200" /> {t("features.all")}
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </PillButton>
    </Reveal>
  )
}
