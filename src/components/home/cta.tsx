"use client"

import { Terminal } from "lucide-react"
import { useMessages, useT } from "@/components/site/locale"
import { Fancy, Logo, useSite } from "@/components/site/settings"
import { DiscordIcon } from "@/components/site/discord-icon"
import { homeMessages } from "@/lib/i18n/areas/home"
import { DEFAULT_SETTINGS } from "@/lib/site/settings"
import { Reveal } from "@/components/kit/reveal"
import { PillButton } from "@/components/kit/button"

export function Cta() {
  const site = useSite()
  const t = useT()
  const m = useMessages(homeMessages)
  const { title, subtitle } = site.cta
  return (
    <Reveal className="mx-auto max-w-[1120px] px-4">
      <div className="ui-hairline relative isolate overflow-hidden rounded-[36px] bg-[#0f0b1c]/70 px-6 pb-28 pt-16 text-center md:rounded-[60px] md:pb-36 md:pt-24">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(70%_90%_at_50%_115%,rgba(124,92,191,0.55),transparent_70%)]" />
        <div aria-hidden className="h-breathe ui-loop absolute inset-x-0 bottom-0 -z-10 h-48 bg-[radial-gradient(50%_100%_at_50%_100%,rgba(196,181,253,0.45),transparent)]" />
        {/* Horizon */}
        <div aria-hidden className="absolute left-1/2 top-[calc(100%-64px)] -z-10 h-[500px] w-[1500px] -translate-x-1/2 rounded-[50%] bg-[#08070d] shadow-[0_-1px_0_rgba(217,204,255,0.75),0_-14px_44px_rgba(155,127,224,0.55)]" />
        <div aria-hidden className="h-float ui-loop mb-6 flex justify-center">
          <Logo size={56} />
        </div>
        <p className="text-balance text-[19px] font-medium tracking-tight text-white/60 md:text-[28px]">
          {subtitle.toLowerCase() === DEFAULT_SETTINGS.cta.subtitle.toLowerCase() ? m("default.cta.subtitle") : subtitle}
        </p>
        <h2 className="mx-auto mt-2 max-w-2xl text-balance font-display text-[30px] font-semibold leading-tight tracking-[-0.03em] md:text-[46px]">
          <Fancy text={title.toLowerCase() === DEFAULT_SETTINGS.cta.title.toLowerCase() ? m("default.cta.title") : title} />
        </h2>
        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <PillButton href={site.links.invite} className="w-full max-w-[280px] sm:w-auto">
            <DiscordIcon className="h-[18px] w-[18px]" /> {t("home.start")}
          </PillButton>
          <PillButton variant="glass" href="/commands" className="w-full max-w-[280px] sm:w-auto">
            <Terminal className="h-4 w-4 text-brand-200" /> {t("nav.commands")}
          </PillButton>
        </div>
      </div>
    </Reveal>
  )
}
