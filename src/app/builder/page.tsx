"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useMemo, useRef, useState } from "react"
import {
  AlertTriangle,
  ArrowRight,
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
import { Kbd, Modal } from "@/components/builder/ui"
import { PageHeader, Reveal, SpotCard, pill } from "@/components/kit"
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
  shield: Shield,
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
    <SpotCard className="flex min-w-0 flex-col [--ui-radius:24px]">
      {/* Discord-style preview; the stretched link below covers the whole card */}
      <div aria-hidden className="relative m-1.5 mb-0 h-[190px] overflow-hidden rounded-[19px] bg-[#313338] px-3.5 pt-3.5">
        <div className="pointer-events-none origin-top-left scale-[0.8] [width:125%]">
          <MessagePreview msg={msg} />
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#313338] to-transparent" />
      </div>
      <div className="flex items-start gap-3 p-4">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-500/15 text-brand-200">
          <Icon className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <h4 className="text-[14.5px] font-semibold">
            <Link href={`/builder/edit?template=${t.id}`} className="after:absolute after:inset-0">{td(`tpl.${t.id}`)}</Link>
          </h4>
          <p className="mt-0.5 text-[12.5px] leading-snug text-white/45">{td(`tpl.${t.id}.d`)}</p>
        </div>
        <button
          type="button"
          aria-label={tr("land.copyScript", { name: td(`tpl.${t.id}`) })}
          onClick={onCopy}
          className={cn(
            "relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/[0.08] bg-white/[0.04] text-white/55 transition-colors hover:bg-white/[0.1] hover:text-white",
            copied && "border-emerald-400/30 text-emerald-300",
          )}
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        </button>
      </div>
    </SpotCard>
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
    <div className="pb-14">
      <PageHeader
        icon={<MessageSquareText className="h-5 w-5" />}
        title={nav("nav.builder")}
        lead={tr("land.subtitle", { name: site.name })}
        aside={
          <label className="ui-hairline flex items-center gap-2.5 rounded-full bg-white/[0.035] px-4">
            <Search className="h-4 w-4 text-white/35" />
            <input ref={search} value={q} onChange={e => setQ(e.target.value)} aria-label={tr("land.search")} placeholder={tr("land.search")} className="h-12 min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-white/35" />
            <Kbd>/</Kbd>
          </label>
        }
      />

      <div className="mx-auto max-w-[1200px] px-5 md:px-10">
        <div className="ui-rise grid gap-4 md:grid-cols-[1.7fr_1fr]">
          <SpotCard className="group grid items-center gap-5 p-3 sm:grid-cols-[250px_minmax(0,1fr)]">
            <div aria-hidden className="rounded-[calc(var(--ui-radius)-12px)] bg-[#313338] p-4">
              <div className="flex items-center gap-2">
                <BotAvatar size={28} />
                <span className="text-[12.5px] font-medium">{site.name}</span>
                <span className="rounded bg-[#5865f2] px-1 text-[9px] font-semibold leading-[14px]">APP</span>
              </div>
              <div className="ml-9 mt-2 space-y-2 rounded-md border-l-[3px] border-brand-400 bg-[#2b2d31] p-3">
                <span className="block h-1.5 w-2/5 rounded-full bg-white/25" />
                <span className="block h-1.5 w-full rounded-full bg-white/10" />
                <span className="block h-1.5 w-4/5 rounded-full bg-white/10" />
                <span className="block h-5 w-16 rounded-md bg-[#5865f2]" />
              </div>
            </div>
            <div className="flex flex-col items-start gap-5 px-3 pb-3 sm:pb-0">
              <h2 className="font-display text-[21px] font-semibold tracking-tight text-brand-200">{tr("land.scratch")}</h2>
              <Link href="/builder/edit" className={pill("primary", "md", "after:absolute after:inset-0")}>
                {tr("land.open")} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </SpotCard>

          <SpotCard>
            <button
              type="button"
              onClick={() => {
                setScript("")
                setImportOpen(true)
              }}
              className="flex h-full min-h-[150px] w-full flex-col items-start justify-between gap-6 rounded-[inherit] p-7 text-left"
            >
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-500/15 text-brand-200">
                <FileInput className="h-5 w-5" />
              </span>
              <span className="flex w-full items-end justify-between gap-3">
                <span className="font-display text-[21px] font-semibold tracking-tight text-brand-200">{tr("import.title")}</span>
                <Kbd>Ctrl V</Kbd>
              </span>
            </button>
          </SpotCard>
        </div>

        <h2 className="ui-title mt-14 font-display text-[28px] font-semibold tracking-[-0.025em] md:text-[34px]">{tr("land.templates")}</h2>
        <div className="-mx-5 mt-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] md:mx-0 md:px-0">
          {["All", ...TEMPLATE_CATEGORIES].map(c => {
            const n = c === "All" ? visible.length : visible.filter(t => t.category === c).length
            return (
              <button
                key={c}
                type="button"
                aria-pressed={cat === c}
                onClick={() => setCat(c)}
                className={cn("ui-hairline shrink-0 rounded-full px-4 py-2 text-[13px] font-medium transition-colors", cat === c ? "bg-brand-500/30 text-white" : "bg-white/[0.03] text-white/55 hover:text-white")}
              >
                {td(`tplCat.${c}`)} <span className="ml-1 font-mono text-[11px] text-white/40">{n}</span>
              </button>
            )
          })}
        </div>

        <div className="mt-8 space-y-10">
          {TEMPLATE_CATEGORIES.filter(c => cat === "All" || c === cat).map(c => {
            const items = visible.filter(t => t.category === c)
            if (!items.length) return null
            const Icon = CATEGORY_ICONS[c]
            return (
              <section key={c} className="ui-lazy">
                <div className="mb-4 flex items-center gap-3">
                  <span className="ui-hairline grid h-9 w-9 place-items-center rounded-xl bg-brand-500/15 text-brand-200">
                    <Icon className="h-4 w-4" />
                  </span>
                  <h3 className="font-display text-[19px] font-semibold tracking-tight">{td(`tplCat.${c}`)}</h3>
                </div>
                <Reveal className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map(t => (
                    <TemplateCard key={t.id} t={t} copied={copied === t.id} onCopy={() => copy(t)} />
                  ))}
                </Reveal>
              </section>
            )
          })}
          {!visible.length && <p className="ui-hairline rounded-[24px] bg-white/[0.02] py-14 text-center text-sm text-white/45">{tr("land.noMatch", { q })}</p>}
        </div>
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
          <button disabled={!script.trim()} onClick={() => open(script)} className={pill("primary", "sm", "disabled:pointer-events-none disabled:opacity-40")}>
            {tr("land.openIn")}
          </button>
        </div>
      </Modal>
    </div>
  )
}
