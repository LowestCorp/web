"use client"

import Link from "next/link"
import { Fragment, type CSSProperties } from "react"
import { ChevronRight, Terminal } from "lucide-react"
import { useMessages, useT } from "@/components/site/locale"
import { useSite } from "@/components/site/settings"
import { DiscordIcon } from "@/components/site/discord-icon"
import { PREFIX_NOTICE_ENABLED, PrefixPill } from "@/components/site/prefix-notice"
import { PillButton } from "@/components/kit/button"
import { homeMessages } from "@/lib/i18n/areas/home"
import { DEFAULT_SETTINGS } from "@/lib/site/settings"
import { useLive } from "@/lib/site/live"
import { Odometer } from "./odometer"
import { ServerMarquee } from "./servers"
import { Showcase } from "./showcase"

const delay = (s: number) => ({ "--delay": `${s}s` }) as CSSProperties

function Title({ text }: { text: string }) {
  return (
    <>
      {text.split("\n").map((line, i) => (
        <span key={i} className="ui-rise block" style={delay(0.08 + i * 0.09)}>
          {line.split(/(\*[^*]+\*)/g).map((part, j) =>
            !part ? null : /^\*[^*]+\*$/.test(part) ? (
              <span key={j} className="relative inline-block">
                <span className="ui-accent">{part.slice(1, -1)}</span>
                <svg aria-hidden viewBox="0 0 200 14" preserveAspectRatio="none" className="h-scribble absolute -bottom-[0.06em] left-0 h-[0.18em] w-full">
                  <path d="M2 9 C40 3 70 12 105 7 S170 3 198 6" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                </svg>
              </span>
            ) : part.trim() ? (
              <Fragment key={j}>
                {/^\s/.test(part) && " "}
                <span className="ui-title">{part.trim()}</span>
                {/\s$/.test(part) && " "}
              </Fragment>
            ) : (
              part
            ),
          )}
        </span>
      ))}
    </>
  )
}

export function Hero({ commands }: { commands: number }) {
  const { data } = useLive()
  const site = useSite()
  const t = useT()
  const m = useMessages(homeMessages)
  const { title, subtitle } = site.hero

  return (
    <section className="relative pt-8 text-center md:pt-14">
      <div className="px-5">
        <div className="ui-rise flex justify-center">
          {PREFIX_NOTICE_ENABLED ? (
            <PrefixPill />
          ) : (
            <Link href="/changelog" className="ui-btn ui-btn-glass ui-btn-sm">
              {t("hero.new")} <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
        <h1 className="mx-auto mt-7 max-w-[900px] text-balance font-display text-[clamp(38px,8vw,76px)] font-semibold leading-[1.08] tracking-[-0.035em]">
          <Title text={title.toLowerCase() === DEFAULT_SETTINGS.hero.title.toLowerCase() ? m("default.hero.title") : title} />
        </h1>
        <p className="ui-rise mx-auto mt-6 max-w-[560px] text-balance text-[15.5px] leading-[1.75] text-white/65 md:text-[17.5px]" style={delay(0.36)}>
          {subtitle.toLowerCase() === DEFAULT_SETTINGS.hero.subtitle.toLowerCase() ? m("default.hero.subtitle") : subtitle}
        </p>
        <div className="ui-rise mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row" style={delay(0.46)}>
          <PillButton href={site.links.invite} className="w-full max-w-[300px] sm:w-auto">
            <DiscordIcon className="h-[18px] w-[18px]" /> {t("hero.invite")}
          </PillButton>
          <PillButton variant="glass" href="/commands" className="w-full max-w-[300px] sm:w-auto">
            <Terminal className="h-[18px] w-[18px] text-brand-200" /> {t("nav.commands")}
            <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11.5px] tabular-nums text-brand-100">{commands}</span>
          </PillButton>
        </div>
        <p className="ui-rise mt-12 text-[14.5px] font-medium text-white/55 md:text-[16px]" style={delay(0.56)}>
          {t("hero.powering")}{" "}
          <span className="font-semibold tabular-nums text-white">{data ? <Odometer value={data.users} /> : "—"}</span> {t("hero.users")}{" "}
          <span className="font-semibold tabular-nums text-white">{data ? <Odometer value={data.servers} /> : "—"}</span> {t("hero.communities")}
        </p>
      </div>
      <div className="mt-6">
        <ServerMarquee />
      </div>
      <div className="ui-rise mt-12 pb-[calc(var(--ui-curve)+56px)] md:mt-16" style={delay(0.4)}>
        <Showcase />
      </div>
    </section>
  )
}
