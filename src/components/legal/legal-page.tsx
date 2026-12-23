"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { Scale } from "lucide-react"
import { cn } from "@/lib/utils"
import { useMessages } from "@/components/site/locale"
import { legalMessages } from "@/lib/i18n/areas/legal"

export interface LegalSection {
  title: string
  /** Párrafos sueltos */
  body?: React.ReactNode[]
  /** Lista con viñetas */
  bullets?: React.ReactNode[]
  /** Puntos numerados (1.1, 1.2…) */
  points?: React.ReactNode[]
}

const TABS = [
  { href: "/terms", label: "legal.terms" },
  { href: "/privacy", label: "legal.privacy" },
] as const

/** Página legal como la de bleed: índice numerado fijo a la izquierda y secciones numeradas. */
export function LegalPage({ title, effective, current, sections }: { title: string; effective: string; current: string; sections: LegalSection[] }) {
  const msg = useMessages(legalMessages)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const els = sections.map((_, i) => document.getElementById(`section-${i + 1}`)).filter(Boolean) as HTMLElement[]
    const obs = new IntersectionObserver(
      entries => {
        const visible = entries.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
        if (visible) setActive(Number(visible.target.id.split("-")[1]) - 1)
      },
      { rootMargin: "-90px 0px -65% 0px" },
    )
    els.forEach(el => obs.observe(el))
    return () => obs.disconnect()
  }, [sections])

  return (
    <div className="mx-auto max-w-[1000px] px-5 pb-10 pt-14">
      <div className="flex flex-wrap items-end justify-between gap-5 border-b border-white/[0.07] pb-8">
        <div>
          <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-brand-200">
            <Scale className="h-5 w-5" />
          </span>
          <h1 className="mt-6 font-display text-[34px] font-semibold tracking-tight">{title}</h1>
          <p className="mt-2 text-[14px] text-white/50">{msg("legal.effective", { date: effective })}</p>
        </div>
        <div className="flex gap-0.5 rounded-xl border border-white/[0.07] bg-white/[0.02] p-1">
          {TABS.map(t => (
            <Link key={t.href} href={t.href} className={cn("rounded-lg px-3 py-1.5 text-[13.5px] transition", current === t.href ? "bg-white/[0.08] text-white" : "text-white/55 hover:text-white")}>
              {msg(t.label)}
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-10 md:grid-cols-[220px_1fr]">
        <nav className="hidden md:block">
          <ol className="sticky top-24 space-y-0.5">
            {sections.map((s, i) => (
              <li key={i}>
                <a
                  href={`#section-${i + 1}`}
                  className={cn(
                    "flex gap-3 rounded-lg px-3 py-2 text-[13.5px] leading-snug transition",
                    active === i ? "bg-white/[0.06] text-white" : "text-white/50 hover:text-white",
                  )}
                >
                  <span className="w-4 shrink-0 text-white/35">{i + 1}</span>
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="space-y-10">
          {sections.map((s, i) => (
            <motion.section
              key={i}
              id={`section-${i + 1}`}
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.4 }}
              className="scroll-mt-24"
            >
              <h2 className="flex items-baseline gap-4 text-[19px] font-semibold">
                <span className="w-5 shrink-0 text-white/40">{i + 1}</span>
                {s.title}
              </h2>
              <div className="mt-3 space-y-3 pl-9 text-[14.5px] leading-relaxed text-white/70">
                {s.body?.map((p, j) => (
                  <p key={j}>{p}</p>
                ))}
                {s.bullets && (
                  <ul className="space-y-2">
                    {s.bullets.map((b, j) => (
                      <li key={j} className="flex gap-3">
                        <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-white/40" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {s.points?.map((p, j) => (
                  <p key={j} className="-ml-9 flex gap-4">
                    <span className="w-5 shrink-0 text-[13px] text-white/40">
                      {i + 1}.{j + 1}
                    </span>
                    <span>{p}</span>
                  </p>
                ))}
              </div>
            </motion.section>
          ))}
        </div>
      </div>
    </div>
  )
}
