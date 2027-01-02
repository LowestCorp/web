"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { ArrowUp, Sparkles } from "lucide-react"
import { LanguageSelect, useT } from "@/components/site/locale"
import { Logo, useSite } from "@/components/site/settings"
import { site as siteConfig } from "@/lib/site/config"
import { company, urls } from "@/lib/site/env"
import { useLive } from "@/lib/site/live"
import { cn } from "@/lib/utils"
import { Band } from "@/components/kit/band"
import { Wordmark } from "./wordmark"

const columnsFor = (site: { links: { invite: string; support: string } }) => [
  {
    title: "footer.bot",
    links: [
      { href: site.links.invite, label: "footer.invite" },
      { href: "/commands", label: "footer.commands" },
      { href: "/music-bots", label: "footer.musicBots" },
      { href: "/status", label: "footer.status" },
      { href: "/builder", label: "footer.builder" },
    ],
  },
  {
    title: "footer.help",
    links: [
      { href: siteConfig.docs, label: "footer.docs" },
      { href: "/faq", label: "footer.faq" },
      { href: site.links.support, label: "footer.support" },
    ],
  },
  {
    title: "footer.legal",
    links: [
      { href: "/donator", label: "footer.donator" },
      { href: "/terms", label: "footer.terms" },
      { href: "/privacy", label: "footer.privacy" },
    ],
  },
]

export function StatusDot({ compact = false }: { compact?: boolean }) {
  const { data, error } = useLive()
  const t = useT()
  const state = !data && !error ? "loading" : error || !data ? "down" : data.incidents > 0 || !data.operational ? "partial" : "ok"
  const label = t(`status.${state}`)

  return (
    <Link href="/status" className="group inline-flex items-center gap-2.5 text-[13px] text-white/65 transition hover:text-white">
      <span className="relative flex h-2.5 w-2.5">
        {state === "ok" && <span className="status-ring ui-loop absolute inline-flex h-full w-full rounded-full bg-emerald-400" />}
        <span
          className={cn(
            "relative inline-flex h-2.5 w-2.5 rounded-full",
            state === "ok" && "status-lub ui-loop bg-emerald-400",
            state === "partial" && "bg-amber-400",
            state === "down" && "bg-rose-400",
            state === "loading" && "bg-white/30",
          )}
        />
      </span>
      {!compact && label}
    </Link>
  )
}

/** Forces decorative motion on or off on this device; reloads so everything restarts. */
function MotionToggle() {
  const t = useT()
  const [on, setOn] = useState<boolean | null>(null)
  useEffect(() => setOn(!document.documentElement.hasAttribute("data-lite")), [])
  const toggle = () => {
    try {
      localStorage.setItem("lw-motion", on ? "off" : "on")
    } catch {
      return
    }
    location.reload()
  }
  if (on === null) return <div className="mt-3 h-8" />
  return (
    <button type="button" aria-pressed={on} onClick={toggle} className="mt-3 flex h-8 items-center gap-2 rounded-full border border-white/10 bg-white/[.03] px-3 text-[12px] font-medium text-white/60 transition-colors hover:text-white">
      <Sparkles className={cn("h-3.5 w-3.5", on && "text-brand-200")} />
      {t(on ? "footer.motionOn" : "footer.motionOff")}
    </button>
  )
}

export function SiteFooter() {
  const site = useSite()
  const t = useT()
  const link = "inline-block py-1 text-[14px] font-medium text-white/50 transition-colors hover:text-white"
  return (
    <footer className="site-footer relative z-10 mt-[calc(var(--ui-curve)+40px)]">
      <Band bodyClassName="!pb-6 !pt-14">
        <div className="mx-auto grid max-w-[1200px] grid-cols-2 gap-x-6 gap-y-10 px-5 md:grid-cols-[1.6fr_1fr_1fr_1fr] md:px-10">
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <Logo size={34} />
              <span className="font-display text-xl font-semibold tracking-tight">{site.name}</span>
            </Link>
            {site.footer.note && <p className="mt-3 max-w-[260px] text-[13px] leading-relaxed text-white/45">{site.footer.note}</p>}
            <div className="mt-5">
              <StatusDot />
            </div>
            <LanguageSelect className="mt-5" />
            <MotionToggle />
          </div>
          {columnsFor(site).map(col => (
            <div key={col.title}>
              <p className="text-[14px] font-semibold text-white">{t(col.title)}</p>
              <ul className="mt-3 space-y-1">
                {col.links.map(l => (
                  <li key={l.label}>
                    {l.href.startsWith("http") ? (
                      <a href={l.href} target="_blank" rel="noopener noreferrer" className={link}>{t(l.label)}</a>
                    ) : (
                      <Link href={l.href} className={link}>{t(l.label)}</Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mx-auto mt-12 max-w-[1200px] px-3 md:px-10">
          <Wordmark />
        </div>

        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-5 pt-4 md:px-10">
          <p className="text-[12.5px] leading-relaxed text-white/40">
            © {new Date().getFullYear()} {company.legal}. {t("footer.rights")}
            <span className="block">
              {t("footer.partOf")}{" "}
              <a href={urls.company} target="_blank" rel="noopener noreferrer" className="font-medium text-white/75 underline-offset-4 transition-colors hover:text-white hover:underline">{company.name}</a>
              . {t("footer.operatedBy")} {company.name}.
            </span>
          </p>
          <button
            type="button"
            aria-label={t("footer.top")}
            onClick={() => window.scrollTo({ top: 0, behavior: document.documentElement.hasAttribute("data-lite") ? "auto" : "smooth" })}
            className="ui-btn ui-btn-glass !h-11 !min-h-0 !w-11 shrink-0 !p-0"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        </div>
      </Band>
    </footer>
  )
}
