"use client"

import Link from "next/link"
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useSearchParams } from "next/navigation"
import { AnimatePresence, motion } from "framer-motion"
import {
  ArrowLeft,
  Braces,
  Check,
  ChevronDown,
  CircleAlert,
  ClipboardPaste,
  Copy,
  FileInput,
  HelpCircle,
  Link2,
  ListTree,
  MessageSquareText,
  Redo2,
  Search,
  SquareDashed,
  Undo2,
  Variable as VariableIcon,
  UserPlus,
  UserMinus,
  Gem,
  Trophy,
  Reply,
  MessageSquare,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Message } from "@/lib/builder/types"
import { charCount, decodeShare, encodeShare, fromScript, problems as findProblems, toScript } from "@/lib/builder/script"
import { FEATURES, FEATURE_CATEGORIES, Feature, variablesFor } from "@/lib/builder/variables"
import { TEMPLATES } from "@/lib/builder/templates"
import { EditorCtx, locate } from "@/components/builder/state"
import { MessageCanvas } from "@/components/builder/editor"
import { Outline, ScriptView, VariableBar, Variables } from "@/components/builder/panels"
import { Kbd, Modal, Popover, clearInsertTarget } from "@/components/builder/ui"
import { useLocale, useMessages, useT } from "@/components/site/locale"
import { builderMessages, type BuilderKey } from "@/lib/i18n/areas/builder"
import { builderDataMessages } from "@/lib/i18n/areas/builder-data"

const DRAFT = "lowest_builder_draft_v2"
const FEATURE_KEY = "lowest_builder_feature"
const NO_POPUP = "lowest_builder_no_copy_popup"
const EMPTY: Message = { content: "", parts: [] }

const FEATURE_ICON: Record<string, typeof UserPlus> = {
  message: MessageSquare,
  join: UserPlus,
  leave: UserMinus,
  boost: Gem,
  level: Trophy,
  reply: Reply,
}

/* ───────────── Pick a Feature ───────────── */

function FeaturePicker({ value, onChange }: { value: Feature | null; onChange: (f: Feature | null) => void }) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState("")
  const [hover, setHover] = useState<Feature | null>(null)
  const tr = useMessages(builderMessages)
  const td = useMessages(builderDataMessages)
  const num = useLocale() === "es" ? "es-419" : "en-US"
  const list = FEATURES.filter(f => (td(`feature.${f.id}`) + td(`featureCat.${f.category}`)).toLowerCase().includes(q.toLowerCase()))
  const shown = hover ?? value ?? list[0]
  const Icon = value ? FEATURE_ICON[value.icon] : SquareDashed

  return (
    <div className="relative min-w-0">
      <button aria-label={tr("feature.pick")} onClick={() => setOpen(o => !o)} className="flex min-w-0 items-center gap-2.5 rounded-lg py-1 pl-1 pr-2 text-left hover:bg-white/[0.04]">
        <span className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-lg border", value ? "border-brand-400/30 bg-brand-500/15 text-brand-200" : "border-dashed border-white/15 text-white/40")}>
          <Icon className="h-4 w-4" />
        </span>
        <span className="min-w-0">
          <span className="flex items-center gap-1 text-[14px] font-semibold">
            {value ? td(`feature.${value.id}`) : tr("feature.pick")} <ChevronDown className="h-3.5 w-3.5 text-white/40" />
          </span>
          {value && <span className="block truncate font-mono text-[10.5px] text-white/40">{value.command}</span>}
        </span>
      </button>
      <Popover open={open} onClose={() => setOpen(false)} className="left-0 top-full mt-1.5 w-[min(340px,88vw)] p-0">
        <label className="m-1.5 flex items-center gap-2 rounded-lg border border-white/[0.06] bg-black/30 px-2">
          <Search className="h-3.5 w-3.5 text-white/30" />
          <input autoFocus value={q} onChange={e => setQ(e.target.value)} placeholder={tr("feature.find")} className="h-8 flex-1 bg-transparent text-[13px] outline-none placeholder:text-white/30" />
        </label>
        <div className="max-h-[300px] overflow-y-auto px-1.5 pb-1.5">
          {FEATURE_CATEGORIES.map(cat => {
            const items = list.filter(f => f.category === cat)
            if (!items.length) return null
            return (
              <div key={cat} className="pt-1">
                <p className="px-2 pb-1 text-[10.5px] font-medium uppercase tracking-wide text-white/30">{td(`featureCat.${cat}`)}</p>
                {items.map(f => {
                  const I = FEATURE_ICON[f.icon]
                  return (
                    <button
                      key={f.id}
                      onMouseEnter={() => setHover(f)}
                      onClick={() => (onChange(f), setOpen(false), setQ(""))}
                      className={cn("flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-[13px] hover:bg-white/[0.06]", value?.id === f.id && "bg-white/[0.05]")}
                    >
                      <I className="h-4 w-4 text-white/55" />
                      <span className="flex-1">{td(`feature.${f.id}`)}</span>
                      <span className="font-mono text-[10.5px] text-white/30">{f.limit.toLocaleString(num)}</span>
                      {value?.id === f.id && <Check className="h-3.5 w-3.5 text-brand-300" />}
                    </button>
                  )
                })}
              </div>
            )
          })}
          {!list.length && <p className="py-5 text-center text-xs text-white/35">{tr("feature.none")}</p>}
        </div>
        {shown && (
          <div className="border-t border-white/[0.06] p-3">
            <p className="font-mono text-[11px] text-brand-200">{shown.command}</p>
            <p className="mt-1 text-[11px] text-white/40">
              {tr("feature.meta", { limit: shown.limit.toLocaleString(num), count: variablesFor(shown).length })}
            </p>
            <p className="mt-1 text-[12px] text-white/60">{td(`feature.${shown.id}.d`)}</p>
          </div>
        )}
        {value && (
          <button onClick={() => (onChange(null), setOpen(false))} className="w-full border-t border-white/[0.06] px-3 py-2 text-left text-[12px] text-white/45 hover:bg-white/[0.03] hover:text-white">
            {tr("feature.clear")}
          </button>
        )}
      </Popover>
    </div>
  )
}

/* ───────────── editor ───────────── */

function Editor() {
  const params = useSearchParams()
  const tr = useMessages(builderMessages)
  const nav = useT()
  const [msg, setMsg] = useState<Message>(EMPTY)
  const [past, setPast] = useState<Message[]>([])
  const [future, setFuture] = useState<Message[]>([])
  const lastMerge = useRef<{ key: string; at: number } | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const [dragging, setDragging] = useState<string | null>(null)
  const [feature, setFeatureState] = useState<Feature | null>(null)
  const [tab, setTab] = useState<"outline" | "variables" | "script">("outline")
  const [importOpen, setImportOpen] = useState(false)
  const [importText, setImportText] = useState("")
  const [copiedOpen, setCopiedOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [pending, setPending] = useState<Message | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [noPopup, setNoPopup] = useState(false)
  const loaded = useRef(false)

  const say = (t: string) => {
    setToast(t)
    setTimeout(() => setToast(x => (x === t ? null : x)), 1800)
  }

  // Refs para que varias ediciones seguidas no se pisen (y sin efectos dentro de los updaters).
  const cur = useRef<Message>(EMPTY)
  const hist = useRef<{ past: Message[]; future: Message[] }>({ past: [], future: [] })
  const commit = useCallback((next: Message, pushHistory: boolean) => {
    const h = hist.current
    if (pushHistory) h.past = [...h.past.slice(-80), cur.current]
    h.future = []
    cur.current = next
    setMsg(next)
    setPast(h.past)
    setFuture(h.future)
  }, [])

  const edit = useCallback(
    (fn: (d: Message) => void, opts?: { merge?: string }) => {
      const next = structuredClone(cur.current)
      fn(next)
      const now = Date.now()
      const merge = Boolean(opts?.merge && lastMerge.current?.key === opts.merge && now - lastMerge.current.at < 1200)
      lastMerge.current = opts?.merge ? { key: opts.merge, at: now } : null
      commit(next, !merge)
    },
    [commit],
  )

  const replace = useCallback(
    (m: Message) => {
      lastMerge.current = null
      commit(m, true)
      setSelected(null)
    },
    [commit],
  )

  /** Carga sin historial (al abrir la página). */
  const load = (m: Message) => {
    cur.current = m
    setMsg(m)
  }

  const undo = useCallback(() => {
    const h = hist.current
    if (!h.past.length) return
    h.future = [cur.current, ...h.future]
    cur.current = h.past[h.past.length - 1]
    h.past = h.past.slice(0, -1)
    lastMerge.current = null
    setMsg(cur.current)
    setPast(h.past)
    setFuture(h.future)
  }, [])
  const redo = useCallback(() => {
    const h = hist.current
    if (!h.future.length) return
    h.past = [...h.past, cur.current]
    cur.current = h.future[0]
    h.future = h.future.slice(1)
    lastMerge.current = null
    setMsg(cur.current)
    setPast(h.past)
    setFuture(h.future)
  }, [])

  const setFeature = (f: Feature | null) => {
    setFeatureState(f)
    try {
      if (f) localStorage.setItem(FEATURE_KEY, f.id)
      else localStorage.removeItem(FEATURE_KEY)
    } catch {}
  }

  /* carga: plantilla, enlace compartido, import o borrador */
  useEffect(() => {
    if (loaded.current) return
    loaded.current = true
    ;(async () => {
      let draft: Message | null = null
      try {
        const d = localStorage.getItem(DRAFT)
        if (d) draft = fromScript(d)
        const f = FEATURES.find(x => x.id === (params.get("feature") || localStorage.getItem(FEATURE_KEY)))
        if (f) setFeatureState(f)
        setNoPopup(localStorage.getItem(NO_POPUP) === "1")
      } catch {}

      let incoming: Message | null = null
      const tpl = TEMPLATES.find(t => t.id === (params.get("template") || params.get("t")))
      if (tpl) {
        incoming = tpl.build()
        const f = FEATURES.find(x => x.id === tpl.feature)
        if (f) setFeature(f)
      } else if (location.hash.startsWith("#s=")) incoming = await decodeShare(location.hash.slice(3))
      else if (params.get("import")) {
        const s = sessionStorage.getItem("lowest_builder_import")
        sessionStorage.removeItem("lowest_builder_import")
        if (s) incoming = fromScript(s)
      }

      const hasDraft = draft && (draft.parts.length || draft.content.trim())
      if (incoming && hasDraft && toScript(draft!) !== toScript(incoming)) {
        load(draft!)
        setPending(incoming)
      } else load(incoming ?? draft ?? EMPTY)
    })()
  }, [params]) // eslint-disable-line react-hooks/exhaustive-deps

  /* borrador */
  useEffect(() => {
    if (!loaded.current) return
    const t = setTimeout(() => {
      try {
        localStorage.setItem(DRAFT, toScript(msg))
      } catch {}
    }, 300)
    return () => clearTimeout(t)
  }, [msg])

  /* atajos */
  useEffect(() => {
    const typing = (t: EventTarget | null) => {
      const el = t as HTMLElement | null
      return !!el && (/input|textarea|select/i.test(el.tagName) || el.isContentEditable)
    }
    const key = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey
      if (mod && e.key.toLowerCase() === "z" && !typing(e.target)) {
        e.preventDefault()
        if (e.shiftKey) redo()
        else undo()
      } else if (mod && e.key.toLowerCase() === "y" && !typing(e.target)) {
        e.preventDefault()
        redo()
      } else if ((e.key === "Delete" || e.key === "Backspace") && selected && !typing(e.target)) {
        e.preventDefault()
        edit(m => {
          const at = locate(m, selected)
          if (at) at.list.splice(at.index, 1)
        })
        setSelected(null)
      } else if (e.key === "Escape" && !typing(e.target)) setSelected(null)
    }
    const paste = (e: ClipboardEvent) => {
      if (typing(e.target)) return
      const text = e.clipboardData?.getData("text") ?? ""
      if (!text.trim()) return
      e.preventDefault()
      setImportText(text)
      setImportOpen(true)
    }
    document.addEventListener("keydown", key)
    document.addEventListener("paste", paste)
    return () => {
      document.removeEventListener("keydown", key)
      document.removeEventListener("paste", paste)
    }
  }, [undo, redo, selected, edit])

  useEffect(() => {
    if (!selected) clearInsertTarget()
  }, [selected])

  const problems = useMemo(() => {
    const map = new Map<string, string[]>()
    for (const p of findProblems(msg)) map.set(p.id, [...(map.get(p.id) ?? []), p.text])
    return map
  }, [msg])
  const problemCount = [...problems.values()].reduce((n, l) => n + l.length, 0)
  const count = charCount(msg)
  const limit = feature?.limit ?? 6000
  const script = useMemo(() => toScript(msg), [msg])

  const copyScript = async () => {
    try {
      await navigator.clipboard.writeText(script)
    } catch {}
    if (noPopup) say(tr("edit.copied"))
    else setCopiedOpen(true)
  }

  const shareLink = async () => {
    const url = `${location.origin}/builder/edit#s=${await encodeShare(msg)}`
    try {
      await navigator.clipboard.writeText(url)
      say(tr("edit.linkCopied"))
    } catch {
      say(tr("edit.linkFailed"))
    }
  }

  const api = { msg, edit, selected, select: setSelected, problems, feature, dragging, setDragging }
  const TABS = [
    { id: "outline", icon: ListTree },
    { id: "variables", icon: VariableIcon },
    { id: "script", icon: Braces },
  ] as const

  return (
    <EditorCtx.Provider value={api}>
      <div className="mx-auto max-w-[1180px] px-4 pb-14 pt-8 sm:px-5">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-brand-200">
              <MessageSquareText className="h-[18px] w-[18px]" />
            </span>
            <h1 className="font-display text-2xl font-semibold tracking-tight">{nav("nav.builder")}</h1>
          </div>
          <div className="flex items-center gap-1 text-[12.5px]">
            <Link href="/builder" aria-label={tr("edit.back")} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-white/60 hover:bg-white/[0.05] hover:text-white">
              <ArrowLeft className="h-3.5 w-3.5" /> {tr("edit.templates")}
            </Link>
            <span className="h-4 w-px bg-white/10" />
            <button aria-label={tr("edit.share")} onClick={shareLink} disabled={!script} className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-white/75 hover:bg-white/[0.07] hover:text-white disabled:opacity-40">
              <Link2 className="h-3.5 w-3.5" /> {tr("edit.shareButton")}
            </button>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_330px]">
          {/* editor */}
          <section aria-label={tr("edit.message")} className="flex h-[72vh] min-h-[520px] flex-col overflow-hidden rounded-[20px] border border-white/[0.07] bg-[#0f0f11] lg:h-[calc(100vh-170px)] lg:max-h-[860px]">
            <div className="flex flex-wrap items-center gap-2 border-b border-white/[0.06] px-3 py-2.5">
              <div className="min-w-0 basis-full sm:basis-auto">
                <FeaturePicker value={feature} onChange={setFeature} />
              </div>
              <div className="ml-auto flex shrink-0 items-center gap-1">
                <button aria-label={tr("edit.undo")} onClick={undo} disabled={!past.length} className="grid h-8 w-8 place-items-center rounded-full border border-white/[0.06] text-white/60 hover:bg-white/[0.06] hover:text-white disabled:opacity-30">
                  <Undo2 className="h-3.5 w-3.5" />
                </button>
                <button aria-label={tr("edit.redo")} onClick={redo} disabled={!future.length} className="grid h-8 w-8 place-items-center rounded-full border border-white/[0.06] text-white/60 hover:bg-white/[0.06] hover:text-white disabled:opacity-30">
                  <Redo2 className="h-3.5 w-3.5" />
                </button>
                {problemCount > 0 && (
                  <button
                    aria-label={tr(problemCount === 1 ? "problems.one" : "problems.other", { count: problemCount })}
                    onClick={() => {
                      setTab("outline")
                      const id = [...problems.keys()][0]
                      setSelected(id)
                      document.getElementById(`part-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" })
                    }}
                    className="flex items-center gap-1 rounded-full px-2 text-[12px] text-red-400 hover:bg-red-500/10"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-red-400" /> {problemCount}
                  </button>
                )}
                <span className="mx-1 hidden h-5 w-px bg-white/[0.08] sm:block" />
                <button aria-label={tr("edit.importShortcut")} onClick={() => (setImportText(""), setImportOpen(true))} className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/[0.06] px-3 text-[12.5px] text-white/75 hover:bg-white/[0.06] hover:text-white">
                  <FileInput className="h-3.5 w-3.5" /> <span className="hidden sm:inline">{tr("import.title")}</span>
                </button>
                <div className="flex items-center rounded-full border border-brand-400/25 bg-brand-500/15">
                  <button aria-label={tr("edit.copyScript")} onClick={copyScript} disabled={!script} className="inline-flex h-8 items-center gap-1.5 rounded-l-full pl-3 pr-2.5 text-[12.5px] font-medium text-brand-50 hover:bg-brand-500/20 disabled:opacity-40">
                    <Copy className="h-3.5 w-3.5" /> <span className="hidden sm:inline">{tr("edit.copyScript")}</span>
                  </button>
                  <button aria-label={tr("edit.howTo")} onClick={() => setHelpOpen(true)} className="grid h-8 w-8 place-items-center rounded-r-full border-l border-brand-400/20 text-brand-100/80 hover:bg-brand-500/20">
                    <HelpCircle className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto bg-[#313338] px-4 pt-4" onClick={() => setSelected(null)}>
              <MessageCanvas />
            </div>

            <VariableBar onAll={() => setTab("variables")} count={count} limit={limit} />
          </section>

          {/* panel derecho */}
          <aside className="flex h-[60vh] min-h-[420px] flex-col overflow-hidden rounded-[20px] border border-white/[0.07] bg-[#0f0f11] lg:h-[calc(100vh-170px)] lg:max-h-[860px]">
            <div role="tablist" className="m-2 grid grid-cols-3 gap-1 rounded-full border border-white/[0.06] bg-black/30 p-1">
              {TABS.map(t => (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={tab === t.id}
                  onClick={() => setTab(t.id)}
                  className={cn("relative flex items-center justify-center gap-1.5 rounded-full py-1.5 text-[12.5px] transition", tab === t.id ? "text-white" : "text-white/45 hover:text-white/80")}
                >
                  {tab === t.id && <motion.span layoutId="builder-tab" className="absolute inset-0 rounded-full bg-white/[0.08]" transition={{ type: "spring", duration: 0.35, bounce: 0.15 }} />}
                  <t.icon className="relative h-3.5 w-3.5" />
                  <span className="relative">{tr(`tabs.${t.id}`)}</span>
                  {t.id === "outline" && problemCount > 0 && <span className="relative rounded-full bg-red-500/20 px-1 text-[10px] text-red-300">{problemCount}</span>}
                </button>
              ))}
            </div>
            <div className="min-h-0 flex-1">{tab === "outline" ? <Outline /> : tab === "variables" ? <Variables /> : <ScriptView />}</div>
          </aside>
        </div>
      </div>

      {/* Import Script */}
      <Modal open={importOpen} onClose={() => setImportOpen(false)} title={tr("import.title")} icon={<FileInput className="h-4 w-4" />} className="max-w-lg">
        <textarea
          aria-label={tr("import.label")}
          autoFocus
          value={importText}
          onChange={e => setImportText(e.target.value)}
          placeholder={tr("import.placeholder")}
          spellCheck={false}
          className="h-48 w-full resize-none rounded-xl border border-white/[0.08] bg-black/40 p-3 font-mono text-[12px] leading-relaxed outline-none placeholder:text-white/25 focus:border-brand-400/50"
        />
        <p className="mt-2 text-[11.5px] text-white/40">{tr("import.note")}</p>
        <div className="mt-3 flex justify-end gap-2">
          <button
            onClick={async () => {
              try {
                setImportText(await navigator.clipboard.readText())
              } catch {}
            }}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12.5px] text-white/60 hover:bg-white/[0.05] hover:text-white"
          >
            <ClipboardPaste className="h-3.5 w-3.5" /> {tr("import.paste")}
          </button>
          <button
            disabled={!importText.trim()}
            onClick={() => {
              replace(fromScript(importText))
              setImportOpen(false)
              say(tr("edit.imported"))
            }}
            className="rounded-full bg-brand-500 px-4 py-1.5 text-[12.5px] font-medium hover:bg-brand-400 disabled:opacity-40"
          >
            {tr("import.replace")}
          </button>
        </div>
      </Modal>

      {/* Script copiado */}
      <Modal open={copiedOpen} onClose={() => setCopiedOpen(false)} title={tr("copied.title")} icon={<Check className="h-4 w-4" />}>
        <ol className="space-y-3 text-[13px]">
          <li className="flex gap-3">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white/[0.06] text-[11px]">1</span>
            <div className="min-w-0">
              <p className="text-white/80">{tr("copied.run")}</p>
              <code className="mt-1 block truncate rounded-lg border border-white/[0.06] bg-black/40 px-2 py-1.5 font-mono text-[11.5px] text-brand-200">{feature?.command ?? ",ce [#channel] <script>"}</code>
            </div>
          </li>
          <li className="flex gap-3">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white/[0.06] text-[11px]">2</span>
            <div className="min-w-0">
              <p className="text-white/80">
                {tr("copied.paste")} <span className="font-mono text-brand-200">{"<script>"}</span>
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-[11.5px] text-white/40">
                <Kbd>Ctrl</Kbd> <Kbd>V</Kbd> {tr("copied.clipboard")}
              </p>
            </div>
          </li>
        </ol>
        <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3">
          <label className="flex items-center gap-2 text-[12px] text-white/50">
            <button
              role="switch"
              aria-checked={noPopup}
              onClick={() => {
                const v = !noPopup
                setNoPopup(v)
                try {
                  localStorage.setItem(NO_POPUP, v ? "1" : "0")
                } catch {}
              }}
              className={cn("relative h-4 w-7 rounded-full transition", noPopup ? "bg-brand-500" : "bg-white/15")}
            >
              <span className={cn("absolute top-0.5 h-3 w-3 rounded-full bg-white transition-all", noPopup ? "left-3.5" : "left-0.5")} />
            </button>
            {tr("copied.noPopup")}
          </label>
          <a href="https://discord.com/app" target="_blank" rel="noreferrer" className="rounded-full bg-brand-500 px-4 py-1.5 text-[12.5px] font-medium hover:bg-brand-400">
            {tr("copied.openDiscord")}
          </a>
        </div>
      </Modal>

      {/* Cómo se usa */}
      <Modal open={helpOpen} onClose={() => setHelpOpen(false)} title={tr("edit.howTo")} icon={<HelpCircle className="h-4 w-4" />} className="max-w-lg">
        <ol className="space-y-2.5 text-[13px] text-white/75">
          {([
            ["feature.pick", "help.pickText"],
            ["help.add", "help.addText"],
            ["help.edit", "help.editText"],
            ["help.vars", "help.varsText"],
            ["help.copy", "help.copyText"],
          ] satisfies [BuilderKey, BuilderKey][]).map(([t, d], i) => (
            <li key={t} className="flex gap-3">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white/[0.06] text-[11px]">{i + 1}</span>
              <p>
                <span className="font-medium text-white">{tr(t)}.</span> {tr(d)}
              </p>
            </li>
          ))}
        </ol>
        <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1.5 border-t border-white/[0.06] pt-3 text-[12px] text-white/50">
          {([
            ["Ctrl Z", "edit.undo"],
            ["Ctrl Y", "edit.redo"],
            ["Ctrl V", "help.importKey"],
            ["/", "help.findKey"],
            [tr("help.deleteKey"), "help.removeKey"],
            ["Esc", "help.deselect"],
          ] satisfies [string, BuilderKey][]).map(([k, d]) => (
            <span key={k} className="flex items-center justify-between gap-2">
              {tr(d)} <Kbd>{k}</Kbd>
            </span>
          ))}
        </div>
      </Modal>

      {/* Reemplazar borrador */}
      <Modal open={Boolean(pending)} onClose={() => setPending(null)} title={tr("draft.title")} icon={<CircleAlert className="h-4 w-4" />}>
        <p className="text-[13px] text-white/60">{tr("draft.text")}</p>
        <div className="mt-4 flex justify-end gap-2">
          <button onClick={() => setPending(null)} className="rounded-full px-4 py-1.5 text-[12.5px] text-white/70 hover:bg-white/[0.05] hover:text-white">
            {tr("draft.keep")}
          </button>
          <button
            onClick={() => {
              if (pending) replace(pending)
              setPending(null)
            }}
            className="rounded-full bg-brand-500 px-4 py-1.5 text-[12.5px] font-medium hover:bg-brand-400"
          >
            {tr("draft.replace")}
          </button>
        </div>
      </Modal>

      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed bottom-6 left-1/2 z-[120] -translate-x-1/2 rounded-full border border-white/[0.08] bg-[#151517] px-4 py-2 text-[12.5px] shadow-xl"
          >
            <Check className="mr-1.5 inline h-3.5 w-3.5 text-emerald-300" />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </EditorCtx.Provider>
  )
}

export default function BuilderEditPage() {
  return (
    <Suspense>
      <Editor />
    </Suspense>
  )
}
