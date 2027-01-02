"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { ChevronDown, Scale } from "lucide-react"
import { cn } from "@/lib/utils"
import { PageHeader } from "@/components/kit"
import { useMessages } from "@/components/site/locale"
import { legalMessages } from "@/lib/i18n/areas/legal"

export interface LegalSection {
  title: string
  body?: React.ReactNode[]
  bullets?: React.ReactNode[]
  points?: React.ReactNode[]
}

const TABS = [
  { href: "/terms", label: "legal.terms" },
  { href: "/privacy", label: "legal.privacy" },
] as const

export function LegalPage({ title, effective, current, sections }: { title: string; effective: string; current: string; sections: LegalSection[] }) {
  const msg = useMessages(legalMessages)
  const [active, setActive] = useState(0)
  const [openToc, setOpenToc] = useState(false)
  const count = sections.length

  useEffect(() => {
    const obs = new IntersectionObserver(
      entries => {
        const visible = entries.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
        if (visible) setActive(Number(visible.target.id.split("-")[1]) - 1)
      },
      { rootMargin: "-90px 0px -65% 0px" },
    )
    for (let i = 1; i <= count; i++) {
      const el = document.getElementById(`section-${i}`)
      if (el) obs.observe(el)
    }
    return () => obs.disconnect()
  }, [count])

  const toc = (
    <ol className="space-y-0.5">
      {sections.map((s, i) => (
        <li key={i}>
          <a
            href={`#section-${i + 1}`}
            onClick={() => setOpenToc(false)}
            aria-current={active === i ? "location" : undefined}
            className={cn("flex gap-3 rounded-xl px-3 py-2 text-[13.5px] leading-snug transition-colors", active === i ? "bg-brand-500/15 text-white" : "text-white/50 hover:text-white")}
          >
            <span className={cn("w-4 shrink-0 font-mono text-[12px]", active === i ? "text-brand-200" : "text-white/30")}>{i + 1}</span>
            {s.title}
          </a>
        </li>
      ))}
    </ol>
  )

  return (
    <div className="pb-10">
      <PageHeader
        icon={<Scale className="h-5 w-5" />}
        title={title}
        lead={msg("legal.effective", { date: effective })}
        aside={
          <div className="flex lg:justify-end">
            <div className="ui-hairline flex gap-1 rounded-full bg-white/[0.03] p-1">
              {TABS.map(t => (
                <Link key={t.href} href={t.href} aria-current={current === t.href ? "page" : undefined} className={cn("rounded-full px-4 py-2 text-[13.5px] font-medium transition-colors", current === t.href ? "bg-brand-500/30 text-white" : "text-white/55 hover:text-white")}>
                  {msg(t.label)}
                </Link>
              ))}
            </div>
          </div>
        }
      />

      <div className="mx-auto grid max-w-[1200px] gap-6 px-5 md:px-10 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-14">
        <div className="ui-hairline rounded-2xl bg-white/[0.02] p-1.5 lg:hidden">
          <button type="button" aria-expanded={openToc} onClick={() => setOpenToc(o => !o)} className="flex min-h-10 w-full items-center justify-between px-3 text-[14px] font-medium">
            {msg("legal.contents")}
            <ChevronDown className={cn("h-4 w-4 text-white/50 transition-transform", openToc && "rotate-180")} />
          </button>
          <div className="ui-collapse" data-open={openToc ? "" : undefined}>
            <div>{toc}</div>
          </div>
        </div>

        <aside className="hidden lg:block">
          <nav aria-label={msg("legal.contents")} className="ui-under-header sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto">
            <p className="px-3 pb-3 text-[12px] font-semibold uppercase tracking-[0.14em] text-white/35">{msg("legal.contents")}</p>
            {toc}
          </nav>
        </aside>

        <div className="max-w-[720px] divide-y divide-white/[0.07]">
          {sections.map((s, i) => (
            <section key={i} id={`section-${i + 1}`} className="scroll-mt-24 py-9 first:pt-1">
              <h2 className="flex items-baseline gap-4 font-display text-[20px] font-semibold tracking-tight">
                <span className="ui-accent w-6 shrink-0 font-mono text-[15px]">{i + 1}</span>
                <span className="ui-title">{s.title}</span>
              </h2>
              <div className="mt-3 space-y-3 text-[15px] leading-[1.75] text-white/70 sm:pl-10">
                {s.body?.map((p, j) => (
                  <p key={j}>{p}</p>
                ))}
                {s.bullets && (
                  <ul className="space-y-2">
                    {s.bullets.map((b, j) => (
                      <li key={j} className="flex gap-3">
                        <span className="mt-[11px] h-1 w-1 shrink-0 rounded-full bg-brand-300" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {s.points?.map((p, j) => (
                  <p key={j} className="flex gap-4 sm:-ml-10">
                    <span className="w-6 shrink-0 font-mono text-[12.5px] text-white/40">
                      {i + 1}.{j + 1}
                    </span>
                    <span>{p}</span>
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
