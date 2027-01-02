"use client"

import dynamic from "next/dynamic"
import { Band } from "@/components/kit/band"
import { Scene } from "@/components/kit/scene"
import { Hero } from "./hero"
import "./home.css"

// Below the fold: separate chunks.
const SecuritySection = dynamic(() => import("./security").then(m => m.SecuritySection))
const IntegrationsSection = dynamic(() => import("./integrations").then(m => m.IntegrationsSection))
const VoicemasterSection = dynamic(() => import("./voicemaster").then(m => m.VoicemasterSection))
const MusicSection = dynamic(() => import("./music").then(m => m.MusicSection))
const MusicBotsSection = dynamic(() => import("./music-bots").then(m => m.MusicBotsSection))
const FeaturesSection = dynamic(() => import("./features").then(m => m.FeaturesSection))
const CommandsDivider = dynamic(() => import("./features").then(m => m.CommandsDivider))
const DemosSection = dynamic(() => import("./demos").then(m => m.DemosSection))
const TrustedSection = dynamic(() => import("./trusted").then(m => m.TrustedSection))
const Cta = dynamic(() => import("./cta").then(m => m.Cta))

export function HomePage({ total, security, commands }: { total: number; security: string; commands: string }) {
  return (
    <>
      <Scene>
        <Hero commands={total} />
      </Scene>
      <Band><SecuritySection more={security} /></Band>
      <Band tone="sky"><DemosSection /></Band>
      <Band><IntegrationsSection /></Band>
      <Band tone="sky"><VoicemasterSection /></Band>
      <Band>
        <MusicSection />
        <div className="mt-24">
          <MusicBotsSection />
        </div>
      </Band>
      <Band tone="sky">
        <FeaturesSection />
        <CommandsDivider total={commands} />
      </Band>
      <TrustedSection />
      <Band bodyClassName="!pb-0"><Cta /></Band>
    </>
  )
}
