"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useMemo, useRef, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Bell,
  Calendar,
  Check,
  ClipboardList,
  Copy,
  FileInput,
  Gavel,
  Gem,
  Gift,
  Hand,
  Hash,
  Inbox,
  LayoutPanelLeft,
  Lock,
  LogOut,
  Megaphone,
  MessageSquareReply,
  MessageSquareText,
  Mic,
  ScrollText,
  Search,
  Shield,
  Tags,
  Ticket,
  TrendingUp,
  Users,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { TEMPLATES, TEMPLATE_CATEGORIES, Template } from "@/lib/builder/templates"
import { MessagePreview } from "@/components/builder/preview"
import { Modal } from "@/components/builder/ui"
import { BotAvatar, useSite } from "@/components/site/settings"
import { useMessages, useT } from "@/components/site/locale"
import { builderMessages } from "@/lib/i18n/areas/builder"
import { builderDataMessages } from "@/lib/i18n/areas/builder-data"

const TEMPLATE_ICONS: Record<string, typeof Hand> = {
  hand: Hand,
  leave: LogOut,
  gem: Gem,
  level: TrendingUp,
  users: Users,
  reply: MessageSquareReply,
  hash: Hash,
  bell: Bell,
  mic: Mic,
  scroll: ScrollText,
  tags: Tags,
  megaphone: Megaphone,
  gift: Gift,
  calendar: Calendar,
  layout: LayoutPanelLeft,
  lock: Lock,
  alert: AlertTriangle,
  gavel: Gavel,
  ticket: Ticket,
  inbox: Inbox,
  clipboard: ClipboardList,
}

const CATEGORY_ICONS: Record<string, typeof Hand> = {
  Members: Users,
  Channels: Hash,
  Community: Megaphone,
  Moderation: Shield,
  Tickets: Ticket,
}

function TemplateCard({ t, onCopy, copied }: { t: Template; onCopy: () => void; copied: boolean }) {
  const tr = useMessages(builderMessages)
  const td = useMessages(builderDataMessages)
  const msg = useMemo(() => t.build(), [t])
  const Icon = TEMPLATE_ICONS[t.icon] ?? MessageSquareText
  return (
    <Link
      href={`/builder/edit?template=${t.id}`}
      className="group relative flex flex-col overflow-hidden rounded-[18px] border border-white/[0.06] bg-[#121116] transition duration-200 hover:-translate-y-0.5 hover:border-white/[0.12] hover:bg-[#15141a]"
    >
      <div className="relative h-[150px] overflow-hidden bg-[#313338]/[0.18] px-3.5 pt-3.5">
        <div className="pointer-events-none origin-top-left scale-[0.78] [width:128%]">
          <MessagePreview msg={msg} />
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#121116] to-transparent transition group-hover:from-[#15141a]" />
      </div>
      <div className="flex items-start gap-3 border-t border-white/[0.04] p-3.5">
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-white/[0.07] bg-white/[0.03] text-white/60">
          <Icon className="h-3.5 w-3.5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[14.5px] font-semibold">{td(`tpl.${t.id}`)}</p>
          <p className="mt-0.5 text-[12.5px] leading-snug text-white/45">{td(`tpl.${t.id}.d`)}</p>
        </div>
        <button
          aria-label={tr("land.copyScript", { name: td(`tpl.${t.id}`) })}
          onClick={e => {
            e.preventDefault()
            e.stopPropagation()
            onCopy()
          }}
          className={cn(
            "grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-white/[0.07] bg-white/[0.03] text-white/50 transition hover:bg-white/[0.08] hover:text-white",
            copied && "border-emerald-400/30 text-emerald-300",
          )}
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
        </button>
      </div>
    </Link>
  )
}

export default function BuilderLanding() {
  const router = useRouter()
  const site = useSite()
  const tr = useMessages(builderMessages)
  const td = useMessages(builderDataMessages)
  const nav = useT()
  const [cat, setCat] = useState<string>("All")
  const [q, setQ] = useState("")
  const [importOpen, setImportOpen] = useState(false)
  const [script, setScript] = useState("")
  const [copied, setCopied] = useState<string | null>(null)
  const search = useRef<HTMLInputElement>(null)

  const matches = (t: Template) => (td(`tpl.${t.id}`) + " " + td(`tpl.${t.id}.d`) + " " + td(`tplCat.${t.category}`)).toLowerCase().includes(q.trim().toLowerCase())
  const visible = TEMPLATES.filter(matches)

  const open = (text: string) => {
    if (!text.trim()) return
    sessionStorage.setItem("lowest_builder_import", text)
    router.push("/builder/edit?import=1")
  }

  // "/" busca, Ctrl V importa (fuera de los campos de texto).
  useEffect(() => {
    const typing = (el: EventTarget | null) => el instanceof HTMLElement && (/input|textarea/i.test(el.tagName) || el.isContentEditable)
    const key = (e: KeyboardEvent) => {
      if (e.key === "/" && !typing(e.target)) {
        e.preventDefault()
        search.current?.focus()
      }
    }
    const paste = (e: ClipboardEvent) => {
      if (typing(e.target) || importOpen) return
      const text = e.clipboardData?.getData("text") ?? ""
      if (!text.trim()) return
      e.preventDefault()
      setScript(text)
      setImportOpen(true)
    }
    document.addEventListener("keydown", key)
    document.addEventListener("paste", paste)
    return () => {
      document.removeEventListener("keydown", key)
      document.removeEventListener("paste", paste)
    }
  }, [importOpen])

  const copy = async (t: Template) => {
    try {
      await navigator.clipboard.writeText(t.script)
    } catch {}
    setCopied(t.id)
    setTimeout(() => setCopied(c => (c === t.id ? null : c)), 1400)
  }

  return (
    <div className="mx-auto max-w-[1000px] px-5 pb-10 pt-14">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-brand-200">
          <MessageSquareText className="h-5 w-5" />
        </span>
        <h1 className="mt-6 font-display text-[34px] font-semibold tracking-tight">{nav("nav.builder")}</h1>
        <p className="mt-2 text-[15px] text-white/50">{tr("land.subtitle", { name: site.name })}</p>
      </motion.div>

      {/* Empezar */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.06 }}
        className="mt-10 grid gap-1.5 rounded-[22px] border border-white/[0.06] bg-white/[0.015] p-1.5 md:grid-cols-[1.7fr_1fr]"
      >
        <Link href="/builder/edit" className="group grid items-center gap-5 rounded-[18px] border border-white/[0.06] bg-[#121116] p-2 transition hover:border-white/[0.12] sm:grid-cols-[230px_1fr]">
          <div className="rounded-[14px] border border-white/[0.06] bg-[#0f0e13] p-3.5">
            <div className="flex items-center gap-2">
              <BotAvatar size={28} />
              <span className="text-[12.5px] font-medium">{site.name}</span>
              <span className="rounded bg-[#5865f2] px-1 text-[9px] font-semibold leading-[14px]">APP</span>
            </div>
            <div className="ml-9 mt-2 space-y-1.5 rounded-md border border-dashed border-white/15 border-l-brand-400 p-2.5 [border-left-style:solid] [border-left-width:3px]">
              <span className="block h-1.5 w-4/5 rounded-full bg-white/10" />
              <span className="block h-1.5 w-full rounded-full bg-white/10" />
            </div>
          </div>
          <div className="flex h-full flex-col justify-between gap-6 py-2 pr-3">
            <div className="flex items-start justify-between">
              <h2 className="text-[15px] font-semibold">{tr("land.scratch")}</h2>
              <ArrowUpRight className="h-4 w-4 text-white/40 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
            </div>
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-4 py-1.5 text-[13px] font-medium transition group-hover:bg-white/[0.1]">
              {tr("land.open")} <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
            </span>
          </div>
        </Link>

        <button
          onClick={() => {
            setScript("")
            setImportOpen(true)
          }}
          className="group flex flex-col justify-between gap-8 rounded-[18px] border border-white/[0.06] bg-[#121116] p-3.5 text-left transition hover:border-white/[0.12]"
        >
          <div className="flex items-start justify-between">
            <span className="grid h-8 w-8 place-items-center rounded-lg border border-white/[0.07] bg-white/[0.03] text-white/70">
              <FileInput className="h-4 w-4" />
            </span>
            <ArrowUpRight className="h-4 w-4 text-white/40 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
          </div>
          <div className="flex items-end justify-between">
            <h2 className="text-[15px] font-semibold">{tr("import.title")}</h2>
            <kbd className="rounded-md border border-white/10 bg-white/[0.03] px-1.5 py-0.5 font-mono text-[10.5px] text-white/50">Ctrl V</kbd>
          </div>
        </button>
      </motion.div>

      <div className="mt-10 h-px bg-white/[0.06]" />

      {/* Plantillas */}
      <h2 className="mt-9 text-[19px] font-semibold">{tr("land.templates")}</h2>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex w-fit max-w-full gap-0.5 overflow-x-auto rounded-full border border-white/[0.06] bg-white/[0.02] p-1 [scrollbar-width:none]">
          {["All", ...TEMPLATE_CATEGORIES].map(c => {
            const n = c === "All" ? visible.length : visible.filter(t => t.category === c).length
            return (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={cn("relative shrink-0 rounded-full px-3 py-1.5 text-[13px] transition", cat === c ? "text-white" : "text-white/55 hover:text-white")}
              >
                {cat === c && <motion.span layoutId="tpl-cat" className="absolute inset-0 rounded-full bg-white/[0.08]" transition={{ type: "spring", duration: 0.35, bounce: 0.15 }} />}
                <span className="relative">
                  {td(`tplCat.${c}`)} <span className="text-white/35">{n}</span>
                </span>
              </button>
            )
          })}
        </div>
        <label className="flex items-center gap-2 rounded-full border border-white/[0.07] bg-white/[0.02] px-3.5 sm:w-[245px]">
          <Search className="h-3.5 w-3.5 text-white/35" />
          <input ref={search} value={q} onChange={e => setQ(e.target.value)} placeholder={tr("land.search")} className="h-9 min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-white/35" />
          <kbd className="rounded border border-white/10 px-1 font-mono text-[10px] text-white/40">/</kbd>
        </label>
      </div>

      <div className="mt-5 space-y-6">
        <AnimatePresence initial={false}>
          {TEMPLATE_CATEGORIES.filter(c => cat === "All" || c === cat).map(c => {
            const items = visible.filter(t => t.category === c)
            if (!items.length) return null
            const Icon = CATEGORY_ICONS[c]
            return (
              <motion.section
                key={c}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="rounded-[22px] border border-white/[0.06] bg-white/[0.015] p-1.5"
              >
                <div className="flex items-center gap-3 px-2.5 py-3">
                  <span className="grid h-8 w-8 place-items-center rounded-lg border border-white/[0.07] bg-white/[0.03] text-white/70">
                    <Icon className="h-4 w-4" />
                  </span>
                  <h3 className="text-[15px] font-semibold">{td(`tplCat.${c}`)}</h3>
                </div>
                <div className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map(t => (
                    <TemplateCard key={t.id} t={t} copied={copied === t.id} onCopy={() => copy(t)} />
                  ))}
                </div>
              </motion.section>
            )
          })}
        </AnimatePresence>
        {!visible.length && <p className="rounded-[22px] border border-dashed border-white/10 py-14 text-center text-sm text-white/40">{tr("land.noMatch", { q })}</p>}
      </div>

      <Modal open={importOpen} onClose={() => setImportOpen(false)} title={tr("import.title")} icon={<FileInput className="h-4 w-4" />} className="max-w-lg">
        <textarea
          aria-label={tr("import.label")}
          autoFocus
          value={script}
          onChange={e => setScript(e.target.value)}
          placeholder={tr("import.placeholder")}
          spellCheck={false}
          className="h-44 w-full resize-none rounded-xl border border-white/[0.08] bg-black/40 p-3 font-mono text-[12px] leading-relaxed outline-none placeholder:text-white/25 focus:border-brand-400/50"
        />
        <p className="mt-2 text-[11.5px] text-white/40">{tr("land.works", { name: site.name })}</p>
        <div className="mt-3 flex justify-end">
          <button disabled={!script.trim()} onClick={() => open(script)} className="rounded-full bg-brand-500 px-4 py-1.5 text-[12.5px] font-medium hover:bg-brand-400 disabled:opacity-40">
            {tr("land.openIn")}
          </button>
        </div>
      </Modal>
    </div>
  )
}
