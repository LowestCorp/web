"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { Check, HelpCircle, Link2, Plus } from "lucide-react"
import { cn } from "@/lib/utils"
import { PageHeader, Reveal, pill } from "@/components/kit"
import { useSite } from "@/components/site/settings"
import { DiscordIcon } from "@/components/site/discord-icon"
import { useMessages } from "@/components/site/locale"
import { faqMessages } from "@/lib/i18n/areas/faq"
import { rich } from "@/lib/i18n/areas/rich"

type QA = { id: string; q: string; a: React.ReactNode }
type Section = { id: string; title: string; items: QA[] }

const Code = ({ children }: { children: React.ReactNode }) => <code className="rounded-md bg-white/[0.07] px-1.5 py-0.5 font-mono text-[12.5px] text-brand-100">{children}</code>
const LINK = "text-brand-200 underline-offset-2 hover:underline"

function useSections(support: string, invite: string): Section[] {
  const t = useMessages(faqMessages)
  const a = (href: string, label: string) => (
    <a href={href} target="_blank" rel="noreferrer" className={LINK}>
      {label}
    </a>
  )
  const code = (text: string) => <Code>{text}</Code>
  const qa = (id: "what" | "free" | "add" | "prefix" | "protect" | "welcome" | "voice" | "silent" | "role" | "help" | "bug", nodes?: Record<string, React.ReactNode>): QA => ({
    id,
    q: t(`faq.${id}.q`),
    a: nodes ? rich(t(`faq.${id}.a`), nodes) : t(`faq.${id}.a`),
  })
  return [
    {
      id: "general",
      title: t("faq.section.general"),
      items: [
        qa("what"),
        qa("free"),
        qa("add", { link: a(invite, t("faq.add.link")), perm: code(t("faq.add.perm")) }),
        qa("prefix", { prefix: code(","), set: code(",prefix set (symbol)"), slash: code("/") }),
      ],
    },
    {
      id: "setup",
      title: t("faq.section.setup"),
      items: [
        qa("protect", { antinuke: code(",antinuke"), antiraid: code(",antiraid") }),
        qa("welcome", {
          builder: <Link href="/builder" className={LINK}>{t("faq.welcome.builder")}</Link>,
          command: code(",welcome add #channel (script)"),
        }),
        qa("voice", { command: code(",voicemaster setup") }),
      ],
    },
    {
      id: "permissions",
      title: t("faq.section.permissions"),
      items: [qa("silent"), qa("role")],
    },
    {
      id: "support",
      title: t("faq.section.support"),
      items: [qa("help", { link: a(support, t("faq.supportServer")) }), qa("bug", { link: a(support, t("faq.supportServer")) })],
    },
  ]
}

function Item({ qa, open, copied, onToggle, onCopy }: { qa: QA; open: boolean; copied: boolean; onToggle: () => void; onCopy: () => void }) {
  const t = useMessages(faqMessages)
  return (
    <div id={qa.id} className={cn("ui-hairline scroll-mt-24 rounded-[22px] bg-gradient-to-b transition-colors", open ? "from-brand-500/[0.14] to-white/[0.02]" : "from-white/[0.035] to-white/[0.015]")}>
      <h3>
        <button type="button" aria-expanded={open} aria-controls={`${qa.id}-a`} onClick={onToggle} className="flex w-full items-center justify-between gap-4 rounded-[22px] px-5 py-4 text-left text-[15px] font-medium md:px-6">
          {qa.q}
          <span className={cn("grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white/[0.06] text-white/60 transition-transform duration-200", open && "rotate-45 bg-brand-500/30 text-white")}>
            <Plus className="h-4 w-4" />
          </span>
        </button>
      </h3>
      <div id={`${qa.id}-a`} className="ui-collapse" data-open={open ? "" : undefined}>
        <div>
          <div className="px-5 pb-5 text-[14.5px] leading-relaxed text-white/60 md:px-6">
            <p>{qa.a}</p>
            <button type="button" onClick={onCopy} className="mt-3 inline-flex min-h-8 items-center gap-1.5 text-[12px] text-white/40 transition hover:text-white">
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Link2 className="h-3.5 w-3.5" />}
              <span role="status">{copied ? t("faq.copied") : t("faq.copy")}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function FaqPage() {
  const site = useSite()
  const t = useMessages(faqMessages)
  const sections = useSections(site.links.support, site.links.invite)
  const [open, setOpen] = useState<string | null>(null)
  const [copied, setCopied] = useState<string | null>(null)

  // Deep links: /faq#prefix opens that question.
  useEffect(() => {
    const fromHash = () => {
      const id = decodeURIComponent(location.hash.slice(1))
      const el = id ? document.getElementById(id) : null
      if (!el) return
      setOpen(id)
      el.scrollIntoView()
    }
    fromHash()
    window.addEventListener("hashchange", fromHash)
    return () => window.removeEventListener("hashchange", fromHash)
  }, [])

  const toggle = (id: string) => {
    const next = open === id ? null : id
    setOpen(next)
    history.replaceState(null, "", next ? `#${next}` : location.pathname)
  }

  const copy = async (id: string) => {
    try {
      await navigator.clipboard.writeText(`${location.origin}/faq#${id}`)
    } catch {
      return
    }
    setCopied(id)
    setTimeout(() => setCopied(c => (c === id ? null : c)), 1600)
  }

  return (
    <div className="pb-10">
      <PageHeader
        icon={<HelpCircle className="h-5 w-5" />}
        title={t("faq.title")}
        lead={t("faq.lead", { name: site.name })}
        aside={
          <div className="flex lg:justify-end">
            <a href={site.links.support} target="_blank" rel="noreferrer" className={pill("glass")}>
              <DiscordIcon className="h-4 w-4" /> {t("faq.ticket")}
            </a>
          </div>
        }
      />

      <div className="mx-auto grid max-w-[1200px] gap-8 px-5 md:px-10 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-14">
        <nav aria-label={t("faq.nav")} className="min-w-0">
          <ul className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] ui-under-header lg:sticky lg:top-24 lg:flex-col lg:gap-1">
            {sections.map(s => (
              <li key={s.id} className="shrink-0">
                <a href={`#${s.id}`} className="flex items-center justify-between gap-3 rounded-full bg-white/[0.035] px-4 py-2 text-[13.5px] text-white/65 transition hover:bg-white/[0.08] hover:text-white lg:rounded-xl lg:bg-transparent">
                  {s.title}
                  <span className="font-mono text-[11px] text-white/35">{s.items.length}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0 space-y-12">
          {sections.map(s => (
            <section key={s.id} id={s.id} className="scroll-mt-24">
              <Reveal>
                <h2 className="ui-title mb-4 font-display text-[24px] font-semibold tracking-[-0.02em]">{s.title}</h2>
                <div className="space-y-2.5">
                  {s.items.map(qa => (
                    <Item key={qa.id} qa={qa} open={open === qa.id} copied={copied === qa.id} onToggle={() => toggle(qa.id)} onCopy={() => copy(qa.id)} />
                  ))}
                </div>
              </Reveal>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
