"use client"

import Link from "next/link"
import { useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { ChevronRight, HelpCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import { useSite } from "@/components/site/settings"
import { DiscordIcon } from "@/components/site/discord-icon"
import { useMessages } from "@/components/site/locale"
import { faqMessages } from "@/lib/i18n/areas/faq"
import { rich } from "@/lib/i18n/areas/rich"

type QA = { id: string; q: string; a: React.ReactNode }

const Code = ({ children }: { children: React.ReactNode }) => <code className="rounded-md bg-white/[0.07] px-1.5 py-0.5 font-mono text-[12.5px] text-brand-100">{children}</code>

function useSections(support: string, invite: string): { id: string; title: string; items: QA[] }[] {
  const t = useMessages(faqMessages)
  const a = (href: string, label: string) => (
    <a href={href} target="_blank" rel="noreferrer" className="text-brand-200 underline-offset-2 hover:underline">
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
          builder: <Link href="/builder" className="text-brand-200 underline-offset-2 hover:underline">{t("faq.welcome.builder")}</Link>,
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

function Item({ qa, open, onToggle, first }: { qa: QA; open: boolean; onToggle: () => void; first: boolean }) {
  return (
    <div className={cn(!first && "border-t border-white/[0.06]")}>
      <button onClick={onToggle} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[15px] font-medium transition hover:bg-white/[0.02]">
        {qa.q}
        <ChevronRight className={cn("h-4 w-4 shrink-0 text-white/40 transition-transform duration-200", open && "rotate-90 text-white/70")} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
            <div className="px-5 pb-5 text-[14.5px] leading-relaxed text-white/60">{qa.a}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function FaqPage() {
  const site = useSite()
  const t = useMessages(faqMessages)
  const sections = useSections(site.links.support, site.links.invite)
  const [open, setOpen] = useState<string | null>(null)

  return (
    <div className="mx-auto max-w-[1000px] px-5 pb-10 pt-14">
      <div className="flex flex-wrap items-end justify-between gap-5 border-b border-white/[0.07] pb-8">
        <div>
          <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-brand-200">
            <HelpCircle className="h-5 w-5" />
          </span>
          <h1 className="mt-6 font-display text-[34px] font-semibold tracking-tight">{t("faq.title")}</h1>
          <p className="mt-2 text-[15px] text-white/50">{t("faq.lead", { name: site.name })}</p>
        </div>
        <a
          href={site.links.support}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-2.5 text-[13.5px] font-medium transition hover:bg-white/[0.07]"
        >
          <DiscordIcon className="h-4 w-4" /> {t("faq.ticket")}
        </a>
      </div>

      <div className="mt-8 space-y-8">
        {sections.map((s, si) => (
          <motion.section
            key={s.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: si * 0.06, duration: 0.4 }}
            className="grid gap-4 md:grid-cols-[260px_1fr]"
          >
            <h2 className="pt-4 text-lg font-semibold">{s.title}</h2>
            <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.02]">
              {s.items.map((qa, i) => (
                <Item key={qa.id} qa={qa} first={i === 0} open={open === qa.id} onToggle={() => setOpen(o => (o === qa.id ? null : qa.id))} />
              ))}
            </div>
          </motion.section>
        ))}
      </div>
    </div>
  )
}
