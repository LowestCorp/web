"use client"

import Image from "next/image"
import Link from "next/link"
import { Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { useSearchParams } from "next/navigation"
import { AnimatePresence, motion } from "framer-motion"
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Braces,
  Check,
  ChevronDown,
  ChevronRight,
  CircleAlert,
  Copy,
  FileInput,
  GalleryHorizontal,
  HelpCircle,
  LayoutPanelLeft,
  Link2,
  ListTree,
  Minus,
  MousePointerClick,
  Plus,
  Redo2,
  RectangleHorizontal,
  Search,
  SquareDashed,
  Trash2,
  Type,
  Undo2,
  Variable as VariableIcon,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Child, Message, Part, PartType, uid } from "@/lib/builder/types"
import { charCount, decodeShare, encodeShare, fromScript, problems, toScript } from "@/lib/builder/script"
import { FEATURES, FeatureId, VARIABLES } from "@/lib/builder/variables"
import { TEMPLATES } from "@/lib/builder/templates"
import { PartView } from "@/components/builder/preview"
import { Markdown } from "@/components/builder/markdown"

/* ───────────────────────── catálogo de partes ───────────────────────── */

type Kind = PartType
const KINDS: { type: Kind; label: string; group: "Message" | "Components v2"; icon: any; description: string; inContainer: boolean }[] = [
  { type: "embed", label: "Embed", group: "Message", icon: LayoutPanelLeft, description: "A box with a coloured edge for a title, text, fields and pictures.", inContainer: false },
  { type: "text", label: "Text", group: "Components v2", icon: Type, description: "Markdown text. Supports headers, lists, quotes and variables.", inContainer: true },
  { type: "section", label: "Section", group: "Components v2", icon: RectangleHorizontal, description: "Text with a thumbnail or a link button on the right.", inContainer: true },
  { type: "gallery", label: "Gallery", group: "Components v2", icon: GalleryHorizontal, description: "Up to 10 images in a grid.", inContainer: true },
  { type: "container", label: "Container", group: "Components v2", icon: SquareDashed, description: "A box that groups other parts, with an optional accent colour.", inContainer: false },
  { type: "separator", label: "Separator", group: "Components v2", icon: Minus, description: "A divider line or extra spacing.", inContainer: true },
  { type: "buttons", label: "Row of buttons", group: "Components v2", icon: MousePointerClick, description: "Up to 5 link buttons.", inContainer: true },
]

function create(type: Kind): Part {
  switch (type) {
    case "text":
      return { id: uid(), type, content: "" }
    case "section":
      return { id: uid(), type, content: "", thumbnail: "{user.avatar}" }
    case "gallery":
      return { id: uid(), type, items: [{ url: "" }] }
    case "separator":
      return { id: uid(), type, divider: true, spacing: "small" }
    case "buttons":
      return { id: uid(), type, buttons: [{ label: "Link", url: "https://" }] }
    case "container":
      return { id: uid(), type, color: "#7c5cbf", children: [{ id: uid(), type: "text", content: "" }] }
    case "embed":
      return { id: uid(), type, color: "#7c5cbf", title: "", description: "", fields: [] }
  }
}

/* ───────────────────────── inserción de variables ───────────────────────── */

let insertTarget: ((v: string) => void) | null = null

function AutoText({
  value,
  onChange,
  placeholder,
  className,
  single = false,
  autoFocus = false,
}: {
  value: string
  onChange: (v: string) => void
  placeholder?: string
  className?: string
  single?: boolean
  autoFocus?: boolean
}) {
  const ref = useRef<HTMLTextAreaElement>(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.height = "0px"
    el.style.height = `${el.scrollHeight}px`
  }, [value])

  return (
    <textarea
      ref={ref}
      rows={1}
      autoFocus={autoFocus}
      value={value}
      placeholder={placeholder}
      spellCheck={false}
      onChange={e => onChange(single ? e.target.value.replace(/\n/g, "") : e.target.value)}
      onFocus={() => {
        insertTarget = v => {
          const el = ref.current!
          const s = el.selectionStart ?? value.length
          const end = el.selectionEnd ?? value.length
          onChange(value.slice(0, s) + v + value.slice(end))
          requestAnimationFrame(() => {
            el.focus()
            el.setSelectionRange(s + v.length, s + v.length)
          })
        }
      }}
      className={cn(
        "w-full resize-none overflow-hidden bg-transparent outline-none placeholder:text-[#6d6f78] focus:rounded focus:bg-black/10",
        className,
      )}
    />
  )
}

/** Texto que se ve formateado y se edita al hacer clic. */
function RichText(props: { value: string; onChange: (v: string) => void; placeholder?: string; className?: string }) {
  const [editing, setEditing] = useState(false)
  if (editing || !props.value.trim()) {
    return (
      <div onBlur={() => setEditing(false)} className={props.className}>
        <AutoText {...props} className="" autoFocus={editing} />
      </div>
    )
  }
  return (
    <div onClick={() => setEditing(true)} className={cn("cursor-text rounded hover:bg-black/10", props.className)}>
      <Markdown text={props.value} />
    </div>
  )
}

function Field({ value, onChange, placeholder, className }: { value?: string; onChange: (v: string) => void; placeholder: string; className?: string }) {
  return (
    <input
      value={value ?? ""}
      placeholder={placeholder}
      onChange={e => onChange(e.target.value)}
      onFocus={e => {
        const el = e.currentTarget
        insertTarget = v => {
          const s = el.selectionStart ?? el.value.length
          onChange(el.value.slice(0, s) + v + el.value.slice(el.selectionEnd ?? s))
        }
      }}
      className={cn(
        "rounded-md border border-white/[0.06] bg-black/25 px-2 py-1 text-xs text-white/85 outline-none placeholder:text-white/25 focus:border-brand-400/50",
        className,
      )}
    />
  )
}

/* ───────────────────────── menú "Add" ───────────────────────── */

function AddMenu({ onPick, inContainer = false, compact = false }: { onPick: (k: Kind) => void; inContainer?: boolean; compact?: boolean }) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState("")
  const [hover, setHover] = useState<Kind | null>(null)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    document.addEventListener("mousedown", close)
    return () => document.removeEventListener("mousedown", close)
  }, [open])

  const kinds = KINDS.filter(k => (!inContainer || k.inContainer) && k.label.toLowerCase().includes(q.toLowerCase()))
  const shown = KINDS.find(k => k.type === (hover ?? kinds[0]?.type))

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] text-[12.5px] text-white/80 transition hover:bg-white/[0.1]",
          compact ? "px-2 py-0.5" : "px-2.5 py-1",
        )}
      >
        <Plus className="h-3.5 w-3.5" /> Add
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.12 }}
            className="absolute left-0 top-full z-40 mt-2 flex gap-2"
          >
            <div className="w-52 rounded-xl border border-white/10 bg-[#17151f] p-1.5 shadow-2xl">
              <label className="flex items-center gap-2 border-b border-white/[0.06] px-2 pb-2 pt-1">
                <Search className="h-3.5 w-3.5 text-white/30" />
                <input autoFocus value={q} onChange={e => setQ(e.target.value)} placeholder="Find a part" className="w-full bg-transparent text-xs outline-none" />
              </label>
              {(["Message", "Components v2"] as const).map(g => {
                const items = kinds.filter(k => k.group === g)
                if (!items.length) return null
                return (
                  <div key={g} className="pt-1.5">
                    <p className="px-2 pb-1 text-[10.5px] text-white/35">{g}</p>
                    {items.map(k => (
                      <button
                        key={k.type}
                        onMouseEnter={() => setHover(k.type)}
                        onClick={() => {
                          onPick(k.type)
                          setOpen(false)
                          setQ("")
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[12.5px] text-white/80 hover:bg-white/[0.07]"
                      >
                        <k.icon className="h-3.5 w-3.5 text-white/45" /> {k.label}
                      </button>
                    ))}
                  </div>
                )
              })}
            </div>
            {shown && (
              <div className="hidden w-44 self-center rounded-xl border border-white/10 bg-[#17151f] p-3 shadow-2xl sm:block">
                <div className="mb-2 grid h-16 place-items-center rounded-lg bg-[#313338]">
                  <shown.icon className="h-6 w-6 text-brand-200" />
                </div>
                <p className="text-xs font-semibold">{shown.label}</p>
                <p className="mt-1 text-[11px] leading-snug text-white/45">{shown.description}</p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ───────────────────────── editores ───────────────────────── */

function Tools({ onUp, onDown, onDelete }: { onUp?: () => void; onDown?: () => void; onDelete: () => void }) {
  return (
    <div className="absolute -right-2 -top-3 z-10 hidden gap-0.5 rounded-lg border border-white/10 bg-[#17151f] p-0.5 shadow-lg group-hover/part:flex">
      {onUp && (
        <button onClick={onUp} className="rounded p-1 text-white/50 hover:bg-white/10 hover:text-white" title="Move up">
          <ArrowUp className="h-3 w-3" />
        </button>
      )}
      {onDown && (
        <button onClick={onDown} className="rounded p-1 text-white/50 hover:bg-white/10 hover:text-white" title="Move down">
          <ArrowDown className="h-3 w-3" />
        </button>
      )}
      <button onClick={onDelete} className="rounded p-1 text-white/50 hover:bg-rose-500/20 hover:text-rose-300" title="Delete">
        <Trash2 className="h-3 w-3" />
      </button>
    </div>
  )
}

function ChildEditor({ c, set }: { c: Child; set: (c: Child) => void }) {
  switch (c.type) {
    case "text":
      return <RichText value={c.content} onChange={content => set({ ...c, content })} placeholder="Text — markdown and {variables} work" />
    case "section":
      return (
        <div className="space-y-2">
          <div className="flex items-start gap-3">
            <RichText value={c.content} onChange={content => set({ ...c, content })} placeholder="Section text" className="min-w-0 flex-1" />
            {c.thumbnail !== undefined ? (
              <div className="relative h-[72px] w-[72px] shrink-0 overflow-hidden rounded-lg bg-black/30">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.thumbnail.includes("{") ? "/lowest.png" : c.thumbnail} alt="" className="h-full w-full object-cover" />
              </div>
            ) : (
              <span className="shrink-0 rounded-md bg-[#4e5058] px-3 py-1.5 text-[13px]">{c.button?.label || "Button"}</span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <select
              value={c.thumbnail !== undefined ? "thumbnail" : "button"}
              onChange={e =>
                set(
                  e.target.value === "thumbnail"
                    ? { ...c, thumbnail: "{user.avatar}", button: undefined }
                    : { ...c, thumbnail: undefined, button: { label: "Open", url: "https://" } },
                )
              }
              className="rounded-md border border-white/[0.06] bg-black/25 px-1.5 py-1 text-xs outline-none"
            >
              <option value="thumbnail">Thumbnail</option>
              <option value="button">Link button</option>
            </select>
            {c.thumbnail !== undefined ? (
              <Field value={c.thumbnail} onChange={thumbnail => set({ ...c, thumbnail })} placeholder="Image URL or {user.avatar}" className="min-w-0 flex-1" />
            ) : (
              <>
                <Field value={c.button?.label} onChange={label => set({ ...c, button: { ...c.button!, label } })} placeholder="Label" className="w-24" />
                <Field value={c.button?.url} onChange={url => set({ ...c, button: { ...c.button!, url } })} placeholder="https://" className="min-w-0 flex-1" />
              </>
            )}
          </div>
        </div>
      )
    case "gallery":
      return (
        <div className="space-y-1.5">
          <PartView p={c} />
          {c.items.map((it, i) => (
            <div key={i} className="flex items-center gap-1.5">
              <Field
                value={it.url}
                onChange={url => set({ ...c, items: c.items.map((x, j) => (j === i ? { ...x, url } : x)) })}
                placeholder="Image URL"
                className="min-w-0 flex-1"
              />
              <label className="flex items-center gap-1 text-[11px] text-white/45">
                <input type="checkbox" checked={Boolean(it.spoiler)} onChange={e => set({ ...c, items: c.items.map((x, j) => (j === i ? { ...x, spoiler: e.target.checked } : x)) })} />
                spoiler
              </label>
              <button onClick={() => set({ ...c, items: c.items.filter((_, j) => j !== i) })} className="text-white/30 hover:text-rose-300">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
          {c.items.length < 10 && (
            <button onClick={() => set({ ...c, items: [...c.items, { url: "" }] })} className="text-xs text-brand-300 hover:text-brand-200">
              + image
            </button>
          )}
        </div>
      )
    case "separator":
      return (
        <div>
          <PartView p={c} />
          <div className="mt-1 flex gap-3 text-[11px] text-white/45">
            <label className="flex items-center gap-1">
              <input type="checkbox" checked={c.divider} onChange={e => set({ ...c, divider: e.target.checked })} /> line
            </label>
            <label className="flex items-center gap-1">
              <input type="checkbox" checked={c.spacing === "large"} onChange={e => set({ ...c, spacing: e.target.checked ? "large" : "small" })} /> large spacing
            </label>
          </div>
        </div>
      )
    case "buttons":
      return (
        <div className="space-y-1.5">
          <div className="flex flex-wrap gap-2">
            {c.buttons.map((b, i) => (
              <div key={i} className="flex items-center gap-1 rounded-md bg-[#4e5058] p-1">
                <Field
                  value={b.emoji}
                  onChange={emoji => set({ ...c, buttons: c.buttons.map((x, j) => (j === i ? { ...x, emoji } : x)) })}
                  placeholder="🙂"
                  className="w-8 border-none bg-transparent px-1 text-center"
                />
                <Field
                  value={b.label}
                  onChange={label => set({ ...c, buttons: c.buttons.map((x, j) => (j === i ? { ...x, label } : x)) })}
                  placeholder="Label"
                  className="w-24 border-none bg-transparent font-medium"
                />
                <button onClick={() => set({ ...c, buttons: c.buttons.filter((_, j) => j !== i) })} className="px-1 text-white/40 hover:text-rose-300">
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
            {c.buttons.length < 5 && (
              <button
                onClick={() => set({ ...c, buttons: [...c.buttons, { label: "Link", url: "https://" }] })}
                className="rounded-md border border-dashed border-white/15 px-2 text-xs text-white/50 hover:text-white"
              >
                + button
              </button>
            )}
          </div>
          {c.buttons.map((b, i) => (
            <div key={i} className="flex items-center gap-1.5 text-[11px] text-white/40">
              <Link2 className="h-3 w-3" />
              <Field
                value={b.url}
                onChange={url => set({ ...c, buttons: c.buttons.map((x, j) => (j === i ? { ...x, url } : x)) })}
                placeholder={`Link for "${b.label}"`}
                className="min-w-0 flex-1"
              />
            </div>
          ))}
        </div>
      )
  }
}

function EmbedEditor({ p, set }: { p: Extract<Part, { type: "embed" }>; set: (p: Part) => void }) {
  return (
    <div className="grid max-w-[520px] grid-cols-[1fr_auto] gap-x-3 rounded-[4px] border-l-4 bg-[#2b2d31] p-3 pr-4" style={{ borderLeftColor: p.color || "#1e1f22" }}>
      <div className="min-w-0 space-y-1.5">
        <div className="flex items-center gap-1.5">
          <Field value={p.author?.icon} onChange={icon => set({ ...p, author: { name: p.author?.name ?? "", ...p.author, icon } })} placeholder="author icon" className="w-24" />
          <AutoText single value={p.author?.name ?? ""} onChange={name => set({ ...p, author: { ...p.author, name } })} placeholder="Author" className="text-[13px] font-semibold" />
        </div>
        <AutoText single value={p.title ?? ""} onChange={title => set({ ...p, title })} placeholder="Title" className="font-semibold text-white" />
        <RichText value={p.description ?? ""} onChange={description => set({ ...p, description })} placeholder="Description" className="text-[14px]" />
        {p.fields.map((f, i) => (
          <div key={i} className="group/field relative rounded bg-black/10 p-1.5">
            <AutoText single value={f.name} onChange={name => set({ ...p, fields: p.fields.map((x, j) => (j === i ? { ...x, name } : x)) })} placeholder="Field name" className="text-[13px] font-semibold" />
            <AutoText value={f.value} onChange={value => set({ ...p, fields: p.fields.map((x, j) => (j === i ? { ...x, value } : x)) })} placeholder="Field value" className="text-[13.5px]" />
            <div className="flex items-center gap-3 text-[11px] text-white/40">
              <label className="flex items-center gap-1">
                <input type="checkbox" checked={f.inline} onChange={e => set({ ...p, fields: p.fields.map((x, j) => (j === i ? { ...x, inline: e.target.checked } : x)) })} /> inline
              </label>
              <button onClick={() => set({ ...p, fields: p.fields.filter((_, j) => j !== i) })} className="hover:text-rose-300">
                remove
              </button>
            </div>
          </div>
        ))}
        {p.fields.length < 25 && (
          <button onClick={() => set({ ...p, fields: [...p.fields, { name: "", value: "", inline: true }] })} className="text-xs text-brand-300 hover:text-brand-200">
            + field
          </button>
        )}
        <div className="grid grid-cols-2 gap-1.5 pt-1">
          <Field value={p.image} onChange={image => set({ ...p, image })} placeholder="Image URL" />
          <Field value={p.thumbnail} onChange={thumbnail => set({ ...p, thumbnail })} placeholder="Thumbnail URL" />
          <Field value={p.footer?.text} onChange={text => set({ ...p, footer: { ...p.footer, text } })} placeholder="Footer" />
          <Field value={p.url} onChange={url => set({ ...p, url })} placeholder="Title link" />
        </div>
        <div className="flex items-center gap-3 pt-1 text-[11px] text-white/45">
          <label className="flex items-center gap-1">
            <input type="checkbox" checked={Boolean(p.timestamp)} onChange={e => set({ ...p, timestamp: e.target.checked })} /> timestamp
          </label>
          <label className="flex items-center gap-1">
            colour <input type="color" value={p.color || "#7c5cbf"} onChange={e => set({ ...p, color: e.target.value })} className="h-4 w-6 cursor-pointer bg-transparent" />
          </label>
        </div>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {p.thumbnail && !p.thumbnail.includes("{") && <img src={p.thumbnail} alt="" className="h-20 w-20 rounded-md object-cover" />}
    </div>
  )
}

/* ───────────────────────── página ───────────────────────── */

const empty: Message = { content: "", parts: [] }
const DRAFT = "lowest_builder_draft"

function move<T>(list: T[], i: number, d: number) {
  const j = i + d
  if (j < 0 || j >= list.length) return list
  const copy = [...list]
  ;[copy[i], copy[j]] = [copy[j], copy[i]]
  return copy
}

function Editor() {
  const params = useSearchParams()
  const [msg, setMsgRaw] = useState<Message>(empty)
  const [past, setPast] = useState<Message[]>([])
  const [future, setFuture] = useState<Message[]>([])
  const [feature, setFeature] = useState<FeatureId>("embed")
  const [tab, setTab] = useState<"outline" | "variables" | "script">("script")
  const [toast, setToast] = useState<string | null>(null)
  const [importOpen, setImportOpen] = useState(false)
  const [importText, setImportText] = useState("")
  const [featureOpen, setFeatureOpen] = useState(false)
  const [help, setHelp] = useState(false)
  const lastPush = useRef(0)

  const setMsg = useCallback((next: Message | ((m: Message) => Message)) => {
    setMsgRaw(prev => {
      const value = typeof next === "function" ? next(prev) : next
      // Agrupa cambios seguidos (escribir) en un solo paso de deshacer.
      if (Date.now() - lastPush.current > 700) {
        setPast(p => [...p.slice(-60), prev])
        setFuture([])
      }
      lastPush.current = Date.now()
      return value
    })
  }, [])

  const undo = () => {
    if (!past.length) return
    setFuture(f => [msg, ...f])
    setMsgRaw(past[past.length - 1])
    setPast(p => p.slice(0, -1))
  }
  const redo = () => {
    if (!future.length) return
    setPast(p => [...p, msg])
    setMsgRaw(future[0])
    setFuture(f => f.slice(1))
  }

  const flash = (t: string) => {
    setToast(t)
    setTimeout(() => setToast(null), 1800)
  }

  // Carga inicial: link compartido → plantilla → import → borrador.
  useEffect(() => {
    ;(async () => {
      const hash = window.location.hash.match(/s=([\w-]+)/)?.[1]
      const template = params.get("template")
      if (hash) {
        const shared = await decodeShare(hash)
        if (shared) return setMsgRaw(shared)
      }
      if (template) {
        const t = TEMPLATES.find(x => x.id === template)
        if (t) {
          setFeature(t.feature)
          return setMsgRaw(t.build())
        }
      }
      if (params.get("import")) {
        const s = sessionStorage.getItem("lowest_builder_import")
        sessionStorage.removeItem("lowest_builder_import")
        if (s) return setMsgRaw(fromScript(s))
      }
      try {
        const d = localStorage.getItem(DRAFT)
        if (d) setMsgRaw(JSON.parse(d))
      } catch {}
    })()
  }, [params])

  useEffect(() => {
    try {
      localStorage.setItem(DRAFT, JSON.stringify(msg))
    } catch {}
  }, [msg])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey
      if (mod && e.key.toLowerCase() === "z" && !e.shiftKey) {
        if ((e.target as HTMLElement).tagName === "TEXTAREA" || (e.target as HTMLElement).tagName === "INPUT") return
        e.preventDefault()
        undo()
      }
      if (mod && (e.key.toLowerCase() === "y" || (e.key.toLowerCase() === "z" && e.shiftKey))) {
        if ((e.target as HTMLElement).tagName === "TEXTAREA" || (e.target as HTMLElement).tagName === "INPUT") return
        e.preventDefault()
        redo()
      }
    }
    const onPaste = (e: ClipboardEvent) => {
      const tag = (e.target as HTMLElement).tagName
      if (tag === "TEXTAREA" || tag === "INPUT") return
      const text = e.clipboardData?.getData("text") || ""
      if (/\{(container|embed|content|text|section)/.test(text)) {
        setMsg(fromScript(text))
        flash("Script imported")
      }
    }
    window.addEventListener("keydown", onKey)
    window.addEventListener("paste", onPaste)
    return () => {
      window.removeEventListener("keydown", onKey)
      window.removeEventListener("paste", onPaste)
    }
  })

  const script = useMemo(() => toScript(msg), [msg])
  const issues = useMemo(() => problems(msg), [msg])
  const chars = useMemo(() => charCount(msg), [msg])
  const feat = FEATURES.find(f => f.id === feature)!
  const vars = VARIABLES.map(g => ({ ...g, items: g.items.filter(v => feat.vars.some(prefix => v.key.startsWith(prefix))) })).filter(g => g.items.length)

  const setPart = (i: number, p: Part) => setMsg(m => ({ ...m, parts: m.parts.map((x, j) => (j === i ? p : x)) }))
  const addPart = (k: Kind) => setMsg(m => ({ ...m, parts: [...m.parts, create(k)] }))

  const copy = async (text: string, label: string) => {
    await navigator.clipboard.writeText(text)
    flash(label)
  }

  const share = async () => {
    const code = await encodeShare(msg)
    const url = `${window.location.origin}/builder/edit#s=${code}`
    window.history.replaceState(null, "", `#s=${code}`)
    copy(url, "Share link copied")
  }

  return (
    <div className="mx-auto max-w-6xl px-5 pb-10 pt-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-brand-200">
            <Braces className="h-4 w-4" />
          </span>
          <h1 className="font-display text-2xl font-semibold">Builder</h1>
        </div>
        <div className="flex items-center gap-1 text-sm">
          <Link href="/builder" className="flex items-center gap-1 rounded-full px-3 py-1.5 text-white/60 hover:text-white">
            <ArrowLeft className="h-3.5 w-3.5" /> Templates
          </Link>
          <span className="h-4 w-px bg-white/10" />
          <button onClick={share} disabled={!msg.parts.length && !msg.content} className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-white/60 hover:text-white disabled:opacity-40">
            <Link2 className="h-3.5 w-3.5" /> Copy share link
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_340px]">
        {/* Editor */}
        <div className="flex min-h-[620px] flex-col overflow-visible rounded-[22px] border border-white/[0.07] bg-[#1a1820]">
          <div className="flex flex-wrap items-center gap-2 border-b border-white/[0.06] px-4 py-3">
            <div className="relative">
              <button onClick={() => setFeatureOpen(o => !o)} className="flex items-center gap-2 rounded-lg px-2 py-1 font-display font-semibold hover:bg-white/5">
                <SquareDashed className="h-4 w-4 text-white/40" /> {feat.label} <ChevronDown className="h-3.5 w-3.5 text-white/40" />
              </button>
              <AnimatePresence>
                {featureOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="absolute left-0 top-full z-40 mt-1 w-56 rounded-xl border border-white/10 bg-[#17151f] p-1 shadow-2xl"
                  >
                    {FEATURES.map(f => (
                      <button
                        key={f.id}
                        onClick={() => {
                          setFeature(f.id)
                          setFeatureOpen(false)
                        }}
                        className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm hover:bg-white/[0.06]"
                      >
                        {f.label} {f.id === feature && <Check className="h-3.5 w-3.5 text-brand-300" />}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <div className="ml-auto flex items-center gap-1">
              <button onClick={undo} disabled={!past.length} className="rounded-full p-1.5 text-white/60 hover:bg-white/5 disabled:opacity-30" title="Undo">
                <Undo2 className="h-4 w-4" />
              </button>
              <button onClick={redo} disabled={!future.length} className="rounded-full p-1.5 text-white/60 hover:bg-white/5 disabled:opacity-30" title="Redo">
                <Redo2 className="h-4 w-4" />
              </button>
              {issues.length > 0 && (
                <span className="flex items-center gap-1 px-1.5 text-xs text-rose-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-rose-400" /> {issues.length}
                </span>
              )}
              <span className="mx-1 h-4 w-px bg-white/10" />
              <button onClick={() => setImportOpen(true)} className="flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 text-xs hover:bg-white/5">
                <FileInput className="h-3.5 w-3.5" /> Import Script
              </button>
              <button onClick={() => copy(script, "Script copied")} className="flex items-center gap-1.5 rounded-full bg-brand-500 px-3 py-1.5 text-xs font-medium hover:bg-brand-400">
                <Copy className="h-3.5 w-3.5" /> Copy Script
              </button>
              <button onClick={() => setHelp(h => !h)} className="rounded-full p-1.5 text-white/50 hover:bg-white/5" title="How to use">
                <HelpCircle className="h-4 w-4" />
              </button>
            </div>
          </div>

          <AnimatePresence>
            {help && (
              <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden border-b border-white/[0.06] bg-brand-500/[0.06]">
                <div className="space-y-1 px-5 py-3 text-xs text-white/65">
                  <p>
                    1. Build your message below. Click any text to edit it, hover a part to move or delete it.
                  </p>
                  <p>
                    2. Click <b>Copy Script</b> and run <code className="rounded bg-black/30 px-1 text-brand-100">{feat.command}</code> in Discord.
                  </p>
                  <p>3. Variables like {"{user.mention}"} are replaced by the bot when the message is sent.</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Mensaje */}
          <div className="flex-1 bg-[#313338] px-4 py-5">
            <div className="flex gap-3 text-[15px] leading-[1.375] text-[#dbdee1]">
              <Image src="/lowest.png" alt="" width={40} height={40} className="h-10 w-10 shrink-0 rounded-full bg-brand-900" />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex items-center gap-1.5">
                  <span className="font-medium text-white">lowest</span>
                  <span className="rounded bg-[#5865f2] px-1 text-[10px] font-semibold leading-[15px] text-white">APP</span>
                  <span className="text-xs text-[#949ba4]">Today at 12:00 PM</span>
                </div>

                {!msg.parts.some(p => p.type !== "embed") && (
                  <RichText value={msg.content} onChange={content => setMsg(m => ({ ...m, content }))} placeholder="Message" />
                )}

                <AnimatePresence initial={false}>
                  {msg.parts.map((p, i) => (
                    <motion.div
                      key={p.id}
                      layout
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      id={`part-${p.id}`}
                      className="group/part relative rounded-lg outline-1 outline-offset-4 outline-brand-400/40 hover:outline-dashed"
                    >
                      <Tools
                        onUp={i > 0 ? () => setMsg(m => ({ ...m, parts: move(m.parts, i, -1) })) : undefined}
                        onDown={i < msg.parts.length - 1 ? () => setMsg(m => ({ ...m, parts: move(m.parts, i, 1) })) : undefined}
                        onDelete={() => setMsg(m => ({ ...m, parts: m.parts.filter(x => x.id !== p.id) }))}
                      />
                      {p.type === "embed" ? (
                        <EmbedEditor p={p} set={np => setPart(i, np)} />
                      ) : p.type === "container" ? (
                        <div className="max-w-[560px] space-y-2 rounded-lg border border-[#3f4147]/60 bg-[#393a41] p-4" style={{ borderLeft: p.color ? `4px solid ${p.color}` : undefined }}>
                          <div className="flex items-center gap-2 text-[11px] text-white/40">
                            accent
                            <input type="color" value={p.color || "#7c5cbf"} onChange={e => setPart(i, { ...p, color: e.target.value })} className="h-4 w-6 cursor-pointer bg-transparent" />
                            <button onClick={() => setPart(i, { ...p, color: undefined })} className="hover:text-white">
                              none
                            </button>
                          </div>
                          <AnimatePresence initial={false}>
                            {p.children.map((c, ci) => (
                              <motion.div key={c.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="group/part relative rounded outline-1 outline-offset-2 outline-white/20 hover:outline-dashed">
                                <Tools
                                  onUp={ci > 0 ? () => setPart(i, { ...p, children: move(p.children, ci, -1) }) : undefined}
                                  onDown={ci < p.children.length - 1 ? () => setPart(i, { ...p, children: move(p.children, ci, 1) }) : undefined}
                                  onDelete={() => setPart(i, { ...p, children: p.children.filter(x => x.id !== c.id) })}
                                />
                                <ChildEditor c={c} set={nc => setPart(i, { ...p, children: p.children.map(x => (x.id === c.id ? nc : x)) })} />
                              </motion.div>
                            ))}
                          </AnimatePresence>
                          <AddMenu inContainer compact onPick={k => setPart(i, { ...p, children: [...p.children, create(k) as Child] })} />
                        </div>
                      ) : (
                        <ChildEditor c={p} set={np => setPart(i, np)} />
                      )}
                    </motion.div>
                  ))}
                </AnimatePresence>

                <AddMenu onPick={addPart} />
              </div>
            </div>
          </div>

          {/* Variables rápidas + contador */}
          <div className="flex items-center gap-2 border-t border-white/[0.06] px-4 py-2.5">
            <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto scrollbar-hide">
              <span className="flex shrink-0 items-center gap-1 text-xs text-white/40">
                <VariableIcon className="h-3.5 w-3.5" /> Into text
              </span>
              {vars[0]?.items.slice(0, 5).map(v => (
                <button
                  key={v.key}
                  onMouseDown={e => e.preventDefault()}
                  onClick={() => insertTarget?.(`{${v.key}}`)}
                  className="shrink-0 rounded-full border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 font-mono text-[11px] text-brand-200 hover:bg-white/[0.08]"
                >
                  {`{${v.key}}`}
                </button>
              ))}
              <button onClick={() => setTab("variables")} className="flex shrink-0 items-center gap-0.5 text-xs text-white/50 hover:text-white">
                All <ChevronRight className="h-3 w-3" />
              </button>
            </div>
            <span className={cn("shrink-0 rounded-full border border-white/[0.08] px-2 py-0.5 font-mono text-[11px]", chars > 4000 ? "text-rose-300" : "text-white/45")}>
              {chars.toLocaleString()} / 4,000
            </span>
          </div>
        </div>

        {/* Panel derecho */}
        <div className="flex max-h-[760px] flex-col overflow-hidden rounded-[22px] border border-white/[0.07] bg-white/[0.02] lg:sticky lg:top-24">
          <div className="m-3 grid grid-cols-3 gap-1 rounded-full bg-white/[0.04] p-1 text-xs">
            {(
              [
                ["outline", "Outline", ListTree],
                ["variables", "Variables", VariableIcon],
                ["script", "Script", Braces],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={cn("relative flex items-center justify-center gap-1 rounded-full py-1.5 transition", tab === id ? "text-white" : "text-white/50 hover:text-white")}
              >
                {tab === id && <motion.span layoutId="builder-tab" className="absolute inset-0 rounded-full bg-white/[0.09]" />}
                <Icon className="relative h-3.5 w-3.5" /> <span className="relative">{label}</span>
              </button>
            ))}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-3">
            {tab === "script" && (
              <pre className="whitespace-pre-wrap break-all rounded-xl bg-black/25 p-3 font-mono text-[11.5px] leading-relaxed text-white/70">
                {script || <span className="text-white/30">Nothing in the message yet.</span>}
              </pre>
            )}

            {tab === "outline" && (
              <div className="space-y-0.5 text-sm">
                <p className="px-2 pb-2 text-xs text-white/35">{msg.parts.length} part{msg.parts.length === 1 ? "" : "s"}</p>
                {msg.content && !msg.parts.some(p => p.type !== "embed") && (
                  <div className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-white/70">
                    <Type className="h-3.5 w-3.5 text-white/35" /> Message text
                  </div>
                )}
                {msg.parts.map(p => {
                  const k = KINDS.find(x => x.type === p.type)!
                  return (
                    <div key={p.id}>
                      <button
                        onClick={() => document.getElementById(`part-${p.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" })}
                        className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-white/75 hover:bg-white/[0.05]"
                      >
                        <k.icon className="h-3.5 w-3.5 text-white/35" /> {k.label}
                        <span className="truncate text-xs text-white/30">
                          {"content" in p && p.content ? `· ${p.content.slice(0, 28)}` : p.type === "embed" && p.title ? `· ${p.title}` : ""}
                        </span>
                      </button>
                      {p.type === "container" &&
                        p.children.map(c => {
                          const ck = KINDS.find(x => x.type === c.type)!
                          return (
                            <div key={c.id} className="ml-5 flex items-center gap-2 border-l border-white/[0.07] py-1 pl-3 text-xs text-white/55">
                              <ck.icon className="h-3 w-3 text-white/30" /> {ck.label}
                            </div>
                          )
                        })}
                    </div>
                  )
                })}
                <div className="px-1 pt-2">
                  <AddMenu onPick={addPart} compact />
                </div>
              </div>
            )}

            {tab === "variables" && (
              <div className="space-y-4">
                <p className="px-1 text-xs text-white/40">Click a text field, then a variable to insert it.</p>
                {vars.map(g => (
                  <div key={g.group}>
                    <p className="px-1 text-[11px] uppercase tracking-wider text-white/30">{g.group}</p>
                    <div className="mt-1.5 space-y-0.5">
                      {g.items.map(v => (
                        <button
                          key={v.key}
                          onMouseDown={e => e.preventDefault()}
                          onClick={() => (insertTarget ? insertTarget(`{${v.key}}`) : copy(`{${v.key}}`, "Variable copied"))}
                          className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-white/[0.05]"
                        >
                          <span className="font-mono text-[11.5px] text-brand-200">{`{${v.key}}`}</span>
                          <span className="truncate text-[11px] text-white/35">{v.description}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {issues.length > 0 && (
            <div className="border-t border-white/[0.06] px-4 py-3">
              <p className="flex items-center gap-1.5 text-xs font-medium text-rose-300">
                <CircleAlert className="h-3.5 w-3.5" /> {issues.length} problem{issues.length === 1 ? "" : "s"}
              </p>
              <ul className="mt-1.5 space-y-0.5 text-[11.5px] text-rose-200/70">
                {issues.slice(0, 4).map(x => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Importar */}
      <AnimatePresence>
        {importOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[80] grid place-items-center bg-black/60 p-5 backdrop-blur-sm" onClick={() => setImportOpen(false)}>
            <motion.div initial={{ scale: 0.96, y: 10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.96 }} onClick={e => e.stopPropagation()} className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#17151f] p-5">
              <div className="flex items-center justify-between">
                <p className="font-display text-lg font-semibold">Import Script</p>
                <button onClick={() => setImportOpen(false)} className="text-white/40 hover:text-white">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <textarea
                autoFocus
                value={importText}
                onChange={e => setImportText(e.target.value)}
                placeholder="{container}{text}Hello {user.mention}{/text}{/container}"
                className="mt-4 h-48 w-full resize-none rounded-xl border border-white/[0.08] bg-black/30 p-3 font-mono text-xs outline-none focus:border-brand-400/50"
              />
              <button
                onClick={() => {
                  setMsg(fromScript(importText))
                  setImportOpen(false)
                  setImportText("")
                  flash("Script imported")
                }}
                className="mt-3 w-full rounded-xl bg-brand-500 py-2.5 text-sm font-medium hover:bg-brand-400"
              >
                Replace message
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="fixed bottom-6 left-1/2 z-[90] flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/10 bg-[#17151f] px-4 py-2 text-sm shadow-2xl"
          >
            <Check className="h-4 w-4 text-emerald-300" /> {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function BuilderEditPage() {
  return (
    <Suspense fallback={null}>
      <Editor />
    </Suspense>
  )
}
