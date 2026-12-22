"use client"

import { useT } from "@/components/site/locale"
import { ArrowUp } from "lucide-react"

import Link from "next/link"
import { LanguageSelect } from "@/components/site/locale"
import { Logo, useSite } from "@/components/site/settings"
import { site as siteConfig } from "@/lib/site"
import { useLive } from "@/lib/api/live"
import { cn } from "@/lib/utils"

const columnsFor = (site: { links: { invite: string; support: string } }) => [
  {
    title: "footer.bot",
    links: [
      { href: site.links.invite, label: "footer.invite", external: true },
      { href: "/commands", label: "footer.commands" },
      { href: "/music-bots", label: "footer.musicBots" },
      { href: "/status", label: "footer.status" },
      { href: "/builder", label: "footer.builder" },
    ],
  },
  {
    title: "footer.help",
    links: [
      { href: siteConfig.docs, label: "footer.docs", external: true },
      { href: "/faq", label: "footer.faq" },
      { href: site.links.support, label: "footer.support", external: true },
    ],
  },
  {
    title: "footer.legal",
    links: [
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
    <Link href="/status" className="group inline-flex items-center gap-2 text-[13px] text-white/60 transition hover:text-white">
      <span className="relative flex h-2.5 w-2.5">
        {state === "ok" && <span className="status-ring absolute inline-flex h-full w-full rounded-full bg-emerald-400" />}
        <span
          className={cn(
            "relative inline-flex h-2.5 w-2.5 rounded-full",
            state === "ok" && "status-lub",
            state === "ok" && "bg-emerald-400",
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

export function SiteFooter() {
  const site = useSite()
  const columns = columnsFor(site)
  const t = useT()
  return (
    <footer className="site-footer relative z-10 mt-24 border-t border-white/[0.06] bg-[#08070c]/80 backdrop-blur">
      <div className="relative mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:grid-cols-2 md:grid-cols-4">
        <button
          aria-label={t("footer.top")}
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="absolute bottom-10 right-5 grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/[0.05] text-white/70 transition hover:-translate-y-0.5 hover:bg-white/[0.1] hover:text-white"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
        <div>
          <Logo size={36} />
          <p className="mt-4 text-[13px] leading-relaxed text-white/45">
            © {new Date().getFullYear()} lowest.pro.
            <br />
            {t("footer.rights")}
          </p>
          {site.footer.note && <p className="mt-2 max-w-[220px] text-[12.5px] leading-relaxed text-white/40">{site.footer.note}</p>}
          <div className="mt-5">
            <StatusDot />
          </div>
          <LanguageSelect className="mt-4" />
        </div>
        {columns.map(col => (
          <div key={col.title}>
            <p className="text-sm font-semibold text-white">{t(col.title)}</p>
            <ul className="mt-4 space-y-2.5">
              {col.links.map(l => (
                <li key={l.label}>
                  {"external" in l && l.external ? (
                    <a href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="text-sm text-white/50 transition-colors hover:text-white">
                      {t(l.label)}
                    </a>
                  ) : (
                    <Link href={l.href} className="text-sm text-white/50 transition-colors hover:text-white">
                      {t(l.label)}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </footer>
  )
}
