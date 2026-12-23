"use client"

import { useT } from "@/components/site/locale"
import { MotionConfig } from "framer-motion"
import { Scene } from "@/components/home/motion"
import { Hero } from "@/components/home/hero"
import { ServerMarquee } from "@/components/home/servers"
import { TrustedSection } from "@/components/home/trusted"
import { SecuritySection } from "@/components/home/security"
import { VoicemasterSection } from "@/components/home/voicemaster"
import { MusicSection } from "@/components/home/music"
import { MusicBotsSection } from "@/components/home/music-bots"
import { IntegrationsSection } from "@/components/home/integrations"
import { CommandsDivider, FeaturesSection } from "@/components/home/features"
import { DotWave } from "@/components/home/bits"
import { Reveal } from "@/components/site/reveal"
import { Catalog } from "@/lib/api/commands"
import staticCatalog from "@/data/commands.json"
import { Fancy, useSite } from "@/components/site/settings"

const catalog = staticCatalog as Catalog
const count = (...ids: string[]) =>
  catalog.categories.filter(c => ids.includes(c.id)).reduce((n, c) => n + c.commands.length, 0)
const plus = (n: number) => `${Math.max(5, Math.floor(n / 5) * 5)}+`

export default function Home() {
  const site = useSite()
  const t = useT()
  return (
    <MotionConfig reducedMotion="user">
    <div className="relative">
      <Scene>
        <Hero fallbackCommands={catalog.total} />
        <ServerMarquee />
      </Scene>
      <Scene lazy><SecuritySection more={plus(count("moderation", "security"))} /></Scene>
      <Scene><DotWave /></Scene>
      <Scene lazy><IntegrationsSection /></Scene>
      <Scene><DotWave flip /></Scene>
      <Scene lazy><VoicemasterSection /></Scene>
      <Scene><DotWave /></Scene>
      <Scene lazy><MusicSection /></Scene>
      <Scene lazy><MusicBotsSection /></Scene>
      <Scene><DotWave flip /></Scene>
      <Scene lazy><FeaturesSection /></Scene>
      <Scene lazy><CommandsDivider total={plus(catalog.total)} /></Scene>
      <Scene lazy><TrustedSection /></Scene>

      <section className="px-5 pb-6">
        <Reveal className="relative mx-auto max-w-[860px] overflow-hidden rounded-[36px] border border-white/[0.08] bg-[#0f0d14] px-8 py-20 text-center">
          <div className="absolute -bottom-32 -left-52 h-[480px] w-[480px] bg-[radial-gradient(closest-side,rgba(124,92,191,0.3),transparent)]" />
          <div className="absolute -right-48 -top-20 h-[440px] w-[440px] bg-[radial-gradient(closest-side,rgba(155,127,224,0.2),transparent)]" />
          <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.12)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_70%)] opacity-40" />
          <div className="absolute -bottom-[340px] left-1/2 h-[480px] w-[900px] -translate-x-1/2 rounded-[50%] border-t border-white/10" />
          <p className="relative text-[22px] font-medium tracking-tight text-white/65 md:text-[26px]">{site.cta.subtitle}</p>
          <h2 className="relative mt-1 font-display text-[26px] font-semibold tracking-tight md:text-[32px]">
            <Fancy text={site.cta.title} />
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
