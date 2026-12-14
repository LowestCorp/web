"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Hero } from "@/components/home/hero"
import { ServerMarquee } from "@/components/home/servers"
import { SecuritySection } from "@/components/home/security"
import { VoicemasterSection } from "@/components/home/voicemaster"
import { MusicSection } from "@/components/home/music"
import { IntegrationsSection } from "@/components/home/integrations"
import { DotWave } from "@/components/home/bits"
import { Reveal } from "@/components/site/reveal"
import { Catalog } from "@/lib/api/commands"
import staticCatalog from "@/data/commands.json"
import { site } from "@/lib/site"

const catalog = staticCatalog as Catalog
const count = (...ids: string[]) =>
  catalog.categories.filter(c => ids.includes(c.id)).reduce((n, c) => n + c.commands.length, 0)
const plus = (n: number) => `${Math.max(5, Math.floor(n / 5) * 5)}+`

export default function Home() {
  return (
    <div className="relative">
      <Hero fallbackCommands={catalog.total} />
      <ServerMarquee />
      <SecuritySection more={plus(count("moderation", "security"))} />
      <DotWave />
      <VoicemasterSection />
      <DotWave />
      <MusicSection />
      <IntegrationsSection />

      <section className="px-5">
        <Reveal className="relative mx-auto max-w-5xl overflow-hidden rounded-[32px] border border-brand-400/20 bg-gradient-to-br from-brand-800/50 via-[#0e0b16] to-[#0e0b16] px-8 py-16 text-center md:px-14">
          <div className="absolute -right-24 -top-24 h-72 w-72 glow-orb" />
          <div className="absolute -bottom-24 -left-24 h-72 w-72 glow-orb opacity-60" />
          <h2 className="relative font-display text-3xl font-semibold tracking-tight md:text-5xl">
            Ready to <span className="text-gradient">level up</span> your server?
          </h2>
          <p className="relative mx-auto mt-4 max-w-md text-white/55">Add lowest in a few seconds. Slash commands show up right away.</p>
          <div className="relative mt-8 flex flex-wrap justify-center gap-3">
            <a href={site.invite} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-medium text-black transition hover:bg-brand-100">
              Invite lowest <ArrowRight className="h-4 w-4" />
            </a>
            <Link href="/commands" className="inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3 text-sm transition hover:bg-white/5">
              Browse {catalog.total} commands
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  )
}
