"use client"

import { useMessages, useT } from "@/components/site/locale"
import { homeMessages } from "@/lib/i18n/areas/home"
import { MotionConfig } from "framer-motion"
import { Scene } from "@/components/home/motion"
import { Hero } from "@/components/home/hero"
import { ServerMarquee } from "@/components/home/servers"
import { DotWave } from "@/components/home/bits"
import { Reveal } from "@/components/site/reveal"
import { Fancy, useSite } from "@/components/site/settings"
import { DEFAULT_SETTINGS } from "@/lib/site-settings"
import dynamic from "next/dynamic"

// Below the fold: still server rendered, but each block is its own chunk and hydrates in its own task.
const SecuritySection = dynamic(() => import("@/components/home/security").then(m => m.SecuritySection))
const IntegrationsSection = dynamic(() => import("@/components/home/integrations").then(m => m.IntegrationsSection))
const VoicemasterSection = dynamic(() => import("@/components/home/voicemaster").then(m => m.VoicemasterSection))
const MusicSection = dynamic(() => import("@/components/home/music").then(m => m.MusicSection))
const MusicBotsSection = dynamic(() => import("@/components/home/music-bots").then(m => m.MusicBotsSection))
const FeaturesSection = dynamic(() => import("@/components/home/features").then(m => m.FeaturesSection))
const CommandsDivider = dynamic(() => import("@/components/home/features").then(m => m.CommandsDivider))
const TrustedSection = dynamic(() => import("@/components/home/trusted").then(m => m.TrustedSection))

export function HomePage({ total, security, commands }: { total: number; security: string; commands: string }) {
  const site = useSite()
  const t = useT()
  const m = useMessages(homeMessages)
  const { title, subtitle } = site.cta
  return (
    <MotionConfig reducedMotion="user">
    <div className="relative">
      <Scene>
        <Hero fallbackCommands={total} />
        <ServerMarquee />
      </Scene>
      <Scene lazy><SecuritySection more={security} /></Scene>
      <Scene lazy height={224}><DotWave /></Scene>
      <Scene lazy><IntegrationsSection /></Scene>
      <Scene lazy height={224}><DotWave flip /></Scene>
      <Scene lazy><VoicemasterSection /></Scene>
      <Scene lazy height={224}><DotWave /></Scene>
      <Scene lazy><MusicSection /></Scene>
      <Scene lazy><MusicBotsSection /></Scene>
      <Scene lazy height={224}><DotWave flip /></Scene>
      <Scene lazy><FeaturesSection /></Scene>
      <Scene lazy><CommandsDivider total={commands} /></Scene>
      <Scene lazy><TrustedSection /></Scene>

      <section className="px-5 pb-6">
        <Reveal className="relative mx-auto max-w-[860px] overflow-hidden rounded-[36px] border border-white/[0.08] bg-[#0f0d14] px-8 py-20 text-center">
          <div className="absolute -bottom-32 -left-52 h-[480px] w-[480px] bg-[radial-gradient(closest-side,rgba(124,92,191,0.3),transparent)]" />
          <div className="absolute -right-48 -top-20 h-[440px] w-[440px] bg-[radial-gradient(closest-side,rgba(155,127,224,0.2),transparent)]" />
          <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.12)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_70%)] opacity-40" />
          <div className="absolute -bottom-[340px] left-1/2 h-[480px] w-[900px] -translate-x-1/2 rounded-[50%] border-t border-white/10" />
          <p className="relative text-[22px] font-medium tracking-tight text-white/65 md:text-[26px]">{subtitle.toLowerCase() === DEFAULT_SETTINGS.cta.subtitle.toLowerCase() ? m("default.cta.subtitle") : subtitle}</p>
          <h2 className="relative mt-1 font-display text-[26px] font-semibold tracking-tight md:text-[32px]">
            <Fancy text={title.toLowerCase() === DEFAULT_SETTINGS.cta.title.toLowerCase() ? m("default.cta.title") : title} />
          </h2>
          <div className="relative mt-9 flex justify-center">
            <a
              href={site.links.invite}
              target="_blank"
              rel="noreferrer"
              className="shine shine-auto inline-flex items-center gap-2 rounded-full border border-brand-300/25 bg-brand-500/25 px-6 py-2.5 text-sm font-medium shadow-[0_0_30px_-8px_rgba(124,92,191,0.8)] transition hover:bg-brand-500/40"
            >
              {t("home.start")}
            </a>
          </div>
        </Reveal>
      </section>
    </div>
    </MotionConfig>
  )
}
