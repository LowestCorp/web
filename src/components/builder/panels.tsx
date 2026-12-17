"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { Calendar, Check, ChevronDown, ChevronLeft, ChevronRight, CircleAlert, Copy, Hash, Search, Server, SlidersHorizontal, Trash2, Trophy, User } from "lucide-react"
import { cn } from "@/lib/utils"
import { Child, Part } from "@/lib/builder/types"
import { scriptLines } from "@/lib/builder/script"
import { VarGroup, Variable, variablesFor } from "@/lib/builder/variables"
import { AddMenu, kindInfo } from "./editor"
import { locate, PART_LABEL, useEditor } from "./state"
import { insertVariable, Kbd } from "./ui"

/* ───────────── Outline ───────────── */

function summary(p: Part | Child): { title: string; note?: string } {
  const clip = (s?: string) => (s || "").replace(/^#{1,3}\s+|^-#\s+|^>\s?/gm, "").replace(/[*_~`|]/g, "").replace(/\s+/g, " ").trim().slice(0, 40)
  switch (p.type) {
    case "text":
      return { title: clip(p.content) || "Empty text" }
    case "section":
      return { title: clip(p.content) || "Empty section", note: p.button ? "Text and a button" : "Text and a picture" }
    case "gallery":
      return { title: "Gallery", note: `${p.items.length} picture${p.items.length === 1 ? "" : "s"}` }
    case "separator":
      return { title: "Separator", note: [p.spacing === "large" && "large", !p.divider && "no line"].filter(Boolean).join(", ") || undefined }
    case "buttons":
      return { title: "Row of buttons", note: `${p.buttons.length} button${p.buttons.length === 1 ? "" : "s"}` }
    case "select":
      return { title: clip(p.placeholder) || "Select", note: `${p.options.length} option${p.options.length === 1 ? "" : "s"}` }
    case "container":
      return { title: "Container", note: `${p.children.length} part${p.children.length === 1 ? "" : "s"}` }
    case "embed":
      return { title: clip(p.title) || clip(p.author?.name) || clip(p.description) || "Embed", note: p.fields.length ? `${p.fields.length} fields` : undefined }
    case "button":
      return { title: clip(p.button.label) || "Button with no label", note: p.button.style === "link" ? "Link" : p.button.style[0].toUpperCase() + p.button.style.slice(1) }
  }
}

function Row({ p, depth = 0 }: { p: Part | Child; depth?: number }) {
  const { selected, select, edit, problems } = useEditor()
  const [folded, setFolded] = useState(false)
  const Icon = kindInfo(p.type).icon
  const s = summary(p)
  const errs = problems.get(p.id)
  const kids = p.type === "container" ? p.children : null
  const sub =
    p.type === "section" && !p.button ? "Picture beside it" : p.type === "embed" ? [p.thumbnail && "Thumbnail", p.image && "Picture"].filter(Boolean).join(" · ") : null

  return (
    <div role="treeitem" aria-label={`${PART_LABEL[p.type]}: ${s.title}`} aria-expanded={kids ? !folded : undefined}>
      <div
        onClick={() => {
          select(p.id)
          document.getElementById(`part-${p.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" })
        }}
        className={cn("group flex cursor-pointer items-center gap-1.5 rounded-lg py-1 pr-1 text-[12.5px] transition", selected === p.id ? "bg-white/[0.07]" : "hover:bg-white/[0.04]")}
        style={{ paddingLeft: 6 + depth * 14 }}
      >
        {kids ? (
          <button aria-label={`Fold ${s.title}`} onClick={e => (e.stopPropagation(), setFolded(f => !f))} className="text-white/35 hover:text-white">
            <ChevronDown className={cn("h-3.5 w-3.5 transition", folded && "-rotate-90")} />
          </button>
        ) : (
          <span className="w-3.5" />
        )}
        <Icon className="h-3.5 w-3.5 shrink-0 text-white/45" />
        <span className="truncate font-medium text-white/85">{s.title}</span>
        {s.note && <span className="truncate text-[11px] text-white/35">{s.note}</span>}
        <span className="ml-auto flex items-center gap-0.5">
          {errs && <CircleAlert className="h-3.5 w-3.5 text-red-400" />}
          <button
            aria-label="Settings"
            onClick={e => (e.stopPropagation(), select(p.id), document.getElementById(`part-${p.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" }))}
            className="hidden rounded p-0.5 text-white/40 hover:bg-white/10 hover:text-white group-hover:block"
          >
            <SlidersHorizontal className="h-3 w-3" />
          </button>
          <button
            aria-label="Delete"
            onClick={e => {
              e.stopPropagation()
              edit(m => {
                const at = locate(m, p.id)
                if (at) at.list.splice(at.index, 1)
              })
            }}
            className="hidden rounded p-0.5 text-white/40 hover:bg-red-500/15 hover:text-red-300 group-hover:block"
          >
            <Trash2 className="h-3 w-3" />
          </button>
        </span>
      </div>
      {sub && (
        <p className="py-0.5 text-[11.5px] text-white/45" style={{ paddingLeft: 26 + (depth + 1) * 14 }}>
          {sub}
        </p>
      )}
      {errs?.map(t => (
        <p key={t} className="pb-0.5 text-[11px] text-red-400/90" style={{ paddingLeft: 26 + (depth + 1) * 14 }}>
          {t}
        </p>
      ))}
      {kids && !folded && (
        <div className="relative">
          <span className="absolute bottom-1 top-0 w-px bg-white/[0.06]" style={{ left: 13 + depth * 14 }} />
          {kids.map(c => (
            <Row key={c.id} p={c} depth={depth + 1} />
          ))}
          <div style={{ paddingLeft: depth * 14 + 18 }}>
            <AddMenu containerId={p.id} variant="row" label="Add to the container" />
          </div>
        </div>
      )}
    </div>
  )
}

export function Outline() {
  const { msg, problems } = useEditor()
  const count = msg.parts.reduce((n, p) => n + 1 + (p.type === "container" ? p.children.length : 0), msg.content.trim() ? 1 : 0)
  const total = [...problems.values()].reduce((n, l) => n + l.length, 0)
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-3 py-2 text-[11.5px]">
        <span className="text-white/40">
          {count} part{count === 1 ? "" : "s"}
        </span>
        {total > 0 && (
          <span className="flex items-center gap-1 text-red-400">
            <CircleAlert className="h-3.5 w-3.5" /> {total} problem{total === 1 ? "" : "s"}
          </span>
        )}
      </div>
      <div role="tree" aria-label="What the message holds" className="min-h-0 flex-1 overflow-y-auto px-1.5 pb-3">
        {msg.content.trim() && (
          <div className="flex items-center gap-1.5 rounded-lg py-1 pl-[26px] text-[12.5px] text-white/70">
            <Hash className="h-3.5 w-3.5 text-white/45" />
            <span className="truncate">{msg.content.replace(/\s+/g, " ").slice(0, 40)}</span>
            <span className="text-[11px] text-white/35">Message</span>
          </div>
        )}
        {msg.parts.map(p => (
          <Row key={p.id} p={p} />
        ))}
        <AddMenu variant="row" label="Add to the message" />
      </div>
    </div>
  )
}

/* ───────────── Variables ───────────── */

const GROUP_ICON: Record<VarGroup, typeof User> = { Member: User, Server: Server, Date: Calendar, Level: Trophy }

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

export function Variables() {
  const { feature } = useEditor()
  const all = variablesFor(feature)
  const [tab, setTab] = useState<"All" | VarGroup>("All")
  const [q, setQ] = useState("")
  const [copied, setCopied] = useState<string | null>(null)
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (e.key === "/" && !/input|textarea/i.test(t.tagName) && !t.isContentEditable) {
        e.preventDefault()
        input.current?.focus()
      }
    }
    document.addEventListener("keydown", key)
    return () => document.removeEventListener("keydown", key)
  }, [])

  const groups = (["Member", "Server", "Date", "Level"] as VarGroup[]).filter(g => all.some(v => v.group === g))
  const list = all.filter(v => (tab === "All" || v.group === tab) && (v.key + v.description).toLowerCase().includes(q.toLowerCase().replace(/[{}]/g, "")))

  const use = async (v: Variable) => {
    await copy(`{${v.key}}`)
    setCopied(v.key)
    setTimeout(() => setCopied(c => (c === v.key ? null : c)), 1200)
  }

  return (
    <div className="flex h-full flex-col">
      <p className="px-3 pt-2 text-[11.5px] text-white/40">Copies to your clipboard</p>
      <label className="mx-3 mt-2 flex items-center gap-2 rounded-lg border border-white/[0.07] bg-black/25 px-2">
        <Search className="h-3.5 w-3.5 text-white/30" />
        <input ref={input} value={q} onChange={e => setQ(e.target.value)} placeholder="Find a variable" className="h-8 flex-1 bg-transparent text-[12.5px] outline-none placeholder:text-white/30" />
        <Kbd>/</Kbd>
      </label>
      <div className="flex gap-1 overflow-x-auto px-3 pt-2 [scrollbar-width:none]">
        {(["All", ...groups] as const).map(g => {
          const n = g === "All" ? all.length : all.filter(v => v.group === g).length
          return (
            <button
              key={g}
              role="tab"
              aria-selected={tab === g}
              onClick={() => setTab(g)}
              className={cn("shrink-0 rounded-full px-2.5 py-1 text-[11.5px] transition", tab === g ? "bg-white/[0.09] text-white" : "text-white/45 hover:text-white")}
            >
              {g} <span className="text-white/35">{n}</span>
            </button>
          )
        })}
      </div>
      <div className="mt-1.5 min-h-0 flex-1 overflow-y-auto px-1.5 pb-3">
        {list.map(v => {
          const Icon = GROUP_ICON[v.group]
          return (
            <button key={v.key} onClick={() => use(v)} className="group flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left hover:bg-white/[0.04]">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-white/[0.04] text-white/45">
                <Icon className="h-3.5 w-3.5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-mono text-[11.5px] text-brand-200">{`{${v.key}}`}</span>
                <span className="block truncate text-[11.5px] text-white/45">{v.description}</span>
              </span>
              <span className={cn("grid h-6 w-6 place-items-center rounded-md text-white/35 transition group-hover:bg-white/[0.06] group-hover:text-white", copied === v.key && "text-emerald-300")}>
                {copied === v.key ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              </span>
            </button>
          )
        })}
        {!list.length && <p className="py-6 text-center text-xs text-white/35">No variables match</p>}
      </div>
    </div>
  )
}

/* ───────────── Script ───────────── */

/** Colorea {nombre: valor}, && y variables. */
function highlight(line: string) {
  const out: React.ReactNode[] = []
  const re = /(\$v)|(\{[a-z_]+\.[a-z_]+\}|\{(?:user|level)\})|(\{\/?[a-z_]+\d*)(:?)|(\s&&\s)|(\})/g
  let last = 0
  let m: RegExpExecArray | null
  let i = 0
  while ((m = re.exec(line))) {
    if (m.index > last) out.push(<span key={i++} className="text-white/85">{line.slice(last, m.index)}</span>)
    if (m[1]) out.push(<span key={i++} className="text-white/25">$v</span>)
    else if (m[2]) out.push(<span key={i++} className="text-brand-200">{m[2]}</span>)
    else if (m[3]) {
      out.push(<span key={i++} className="text-white/35">{"{"}</span>)
      out.push(<span key={i++} className="text-sky-300/90">{m[3].slice(1)}</span>)
      if (m[4]) out.push(<span key={i++} className="text-white/35">: </span>)
      if (m[4] && line[re.lastIndex] === " ") re.lastIndex++
    } else if (m[5]) out.push(<span key={i++} className="text-white/30">{m[5]}</span>)
    else if (m[6]) out.push(<span key={i++} className="text-white/35">{"}"}</span>)
    last = re.lastIndex
  }
  if (last < line.length) out.push(<span key={i++} className="text-white/85">{line.slice(last)}</span>)
  return out
}

export function ScriptView() {
  const { msg, problems } = useEditor()
  const lines = useMemo(() => {
    let inside = false
    return scriptLines(msg).map(text => {
      if (text === "{/container}") inside = false
      const row = { text, indent: inside }
      if (text === "{container}") inside = true
      return row
    })
  }, [msg])
  const all = [...problems.values()].flat()
  return (
    <div className="flex h-full flex-col">
      <div aria-label="The message as code" role="textbox" aria-readonly className="min-h-0 flex-1 overflow-auto whitespace-pre-wrap break-words px-3 py-2.5 font-mono text-[11.5px] leading-[1.7]">
        {lines.length ? (
          lines.map((l, i) => (
            <div key={i} className={cn(l.indent && "pl-3", l.text.startsWith("$v") && "pl-3")}>
              {highlight(l.text)}
            </div>
          ))
        ) : (
          <p className="text-white/30">Nothing in the message yet.</p>
        )}
      </div>
      {all.length > 0 && (
        <div className="border-t border-white/[0.06] px-3 py-2.5 text-[11.5px]">
          <p className="flex items-center gap-1.5 text-red-400">
            <CircleAlert className="h-3.5 w-3.5" /> {all.length} problem{all.length === 1 ? "" : "s"}
          </p>
          {all.slice(0, 4).map((t, i) => (
            <p key={i} className="pl-5 text-red-400/80">
              {t}
            </p>
          ))}
        </div>
      )}
    </div>
  )
}

/* ───────────── barra inferior: Into Text + contador ───────────── */

export function VariableBar({ onAll, count, limit }: { onAll: () => void; count: number; limit: number }) {
  const { feature } = useEditor()
  const vars = variablesFor(feature)
  const ref = useRef<HTMLDivElement>(null)
  const [flash, setFlash] = useState<string | null>(null)
  const scroll = (d: number) => ref.current?.scrollBy({ left: d * 180, behavior: "smooth" })
  const pct = Math.min(1, count / limit)
  const over = count > limit

  const put = async (key: string) => {
    if (!insertVariable(`{${key}}`)) await copy(`{${key}}`)
    setFlash(key)
    setTimeout(() => setFlash(f => (f === key ? null : f)), 900)
  }

  return (
    <div className="flex items-center gap-2 border-t border-white/[0.06] px-3 py-2">
      <div className="flex min-w-0 flex-1 items-center gap-1 rounded-full border border-white/[0.06] bg-black/25 py-1 pl-2.5 pr-1">
        <span className="shrink-0 text-[11px] text-white/45">
          <span className="font-mono text-white/35">(x)</span> Into Text
        </span>
        <button aria-label="Show earlier variables" onClick={() => scroll(-1)} className="hidden shrink-0 rounded-full p-0.5 text-white/35 hover:text-white sm:block">
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>
        <div ref={ref} className="flex min-w-0 flex-1 gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {vars.map(v => (
            <button
              key={v.key}
              onMouseDown={e => e.preventDefault()}
              onClick={() => put(v.key)}
              title={v.description}
              className={cn("shrink-0 rounded-full border border-white/[0.06] bg-white/[0.03] px-2 py-0.5 font-mono text-[10.5px] text-brand-200 transition hover:bg-white/[0.08]", flash === v.key && "border-emerald-400/40 text-emerald-300")}
            >
              {`{${v.key}}`}
            </button>
          ))}
        </div>
        <button aria-label="Show more variables" onClick={() => scroll(1)} className="shrink-0 rounded-full p-0.5 text-white/35 hover:text-white">
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
        <button aria-label="All variables" onClick={onAll} className="shrink-0 rounded-full px-2 py-0.5 text-[11px] text-white/60 hover:bg-white/[0.06] hover:text-white">
          All
        </button>
      </div>
      <div className={cn("flex shrink-0 items-center gap-1.5 rounded-full border border-white/[0.06] bg-black/25 px-2.5 py-1 font-mono text-[11px]", over ? "text-red-400" : "text-white/45")}>
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 -rotate-90">
          <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeOpacity={0.2} strokeWidth="2" />
          <circle cx="8" cy="8" r="6" fill="none" stroke={over ? "#f87171" : "#a78bfa"} strokeWidth="2" strokeDasharray={`${pct * 37.7} 37.7`} strokeLinecap="round" />
        </svg>
        <span className={over ? "" : "text-white/80"}>{count.toLocaleString("en-US")}</span> / {limit.toLocaleString("en-US")}
      </div>
    </div>
  )
}

