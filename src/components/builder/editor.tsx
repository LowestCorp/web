"use client"

import { ReactNode, useMemo, useRef, useState } from "react"
import {
  ArrowDown,
  ArrowUp,
  Ban,
  ChevronDown,
  Clock,
  Columns2,
  Copy,
  ExternalLink,
  EyeOff,
  GripVertical,
  ImageIcon,
  ImagePlus,
  LayoutGrid,
  LayoutPanelLeft,
  Link2,
  ListPlus,
  MessageSquare,
  Minus,
  MousePointerClick,
  Palette,
  Plus,
  RectangleHorizontal,
  Search,
  Smile,
  SquareDashed,
  Trash2,
  Type,
  ChevronsUpDown,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Btn, Child, ChildType, Container, Embed, Message, Part, PartType, isClassic, isV2, uid } from "@/lib/builder/types"
import { preview } from "@/lib/builder/variables"
import { BUTTON_STYLES } from "./preview"
import { AutoText, ColorPicker, ImagePicker, Input, Popover, RichText, Tool, ToolSep, Toolbar } from "./ui"
import { BotAvatar, useSite } from "@/components/site/settings"
import { cloneWithIds, create, findPart, locate, newButton, useEditor } from "./state"
import { useLocale, useMessages } from "@/components/site/locale"
import { builderMessages, type BuilderKey } from "@/lib/i18n/areas/builder"

/* ───────────── catálogo para "Add" ───────────── */

type Kind = PartType | ChildType
interface KindInfo {
  type: Kind
  group: "Message" | "Components v2"
  sub?: "Content" | "Layout" | "Buttons and menus"
  icon: typeof Type
}

export const KINDS: KindInfo[] = [
  { type: "embed", group: "Message", icon: LayoutPanelLeft },
  { type: "button", group: "Message", icon: MousePointerClick },
  { type: "text", group: "Components v2", sub: "Content", icon: Type },
  { type: "section", group: "Components v2", sub: "Content", icon: Columns2 },
  { type: "gallery", group: "Components v2", sub: "Content", icon: LayoutGrid },
  { type: "container", group: "Components v2", sub: "Layout", icon: SquareDashed },
  { type: "separator", group: "Components v2", sub: "Layout", icon: Minus },
  { type: "buttons", group: "Components v2", sub: "Buttons and menus", icon: RectangleHorizontal },
  { type: "select", group: "Components v2", sub: "Buttons and menus", icon: ChevronsUpDown },
]
export const kindInfo = (t: string) => KINDS.find(k => k.type === t)!

/** Qué se puede añadir y por qué no. */
function availability(msg: Message, inContainer: boolean, k: KindInfo): BuilderKey | null {
  if (inContainer) {
    if (k.group === "Message" || k.type === "container") return "add.notInContainer"
    return null
  }
  if (k.group === "Message") {
    if (isV2(msg)) return "add.noV2"
    if (k.type === "embed" && msg.parts.filter(p => p.type === "embed").length >= 10) return "add.maxEmbeds"
    if (k.type === "button" && msg.parts.filter(p => p.type === "button").length >= 25) return "add.maxButtons"
    return null
  }
  if (isClassic(msg)) return "add.noClassic"
  return null
}

export function AddMenu({ containerId, className, label, variant = "pill" }: { containerId?: string; className?: string; label?: string; variant?: "pill" | "row" }) {
  const { msg, edit, select } = useEditor()
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState("")
  const [hover, setHover] = useState<Kind | null>(null)
  const tr = useMessages(builderMessages)
  const inContainer = Boolean(containerId)

  const list = KINDS.filter(k => !(inContainer && (k.group === "Message" || k.type === "container")) && tr(`kind.${k.type}`).toLowerCase().includes(q.toLowerCase()))
  const shown = KINDS.find(k => k.type === (hover ?? list.find(k => !availability(msg, inContainer, k))?.type ?? list[0]?.type))

  const pick = (k: KindInfo) => {
    if (availability(msg, inContainer, k)) return
    const part = create(k.type)
    edit(d => {
      if (containerId) {
        const box = d.parts.find(p => p.id === containerId) as Container | undefined
        box?.children.push(part as Child)
      } else {
        // Al pasar a V2 el texto del mensaje se convierte en un Text.
        if (k.group !== "Message" && d.content.trim() && !d.parts.length) {
          d.parts.push({ id: uid(), type: "text", content: d.content })
          d.content = ""
        }
        d.parts.push(part)
      }
    })
    select(part.type === "container" ? (part as Container).children[0].id : part.id)
    setOpen(false)
    setQ("")
  }

  const groups: { title: NonNullable<KindInfo["sub"]> | KindInfo["group"]; items: KindInfo[] }[] = []
  for (const k of list) {
    const title = k.sub ?? k.group
    const g = groups.find(x => x.title === title) ?? (groups.push({ title, items: [] }), groups[groups.length - 1])
    g.items.push(k)
  }
  const disabledNote = list.map(k => availability(msg, inContainer, k)).find(Boolean)

  return (
    <div className={cn("relative", className)}>
      {variant === "pill" ? (
        <button
          aria-label={containerId ? tr("add.toContainer") : tr("add.toMessage")}
          onClick={e => (e.stopPropagation(), setOpen(o => !o))}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.04] py-1 pl-1 pr-3 text-[12.5px] font-medium text-white/80 transition hover:bg-white/[0.08]"
        >
          <span className="grid h-5 w-5 place-items-center rounded-full bg-white/[0.08]">
            <Plus className="h-3 w-3" />
          </span>
          {label ?? tr("add.label")}
        </button>
      ) : (
        <button onClick={e => (e.stopPropagation(), setOpen(o => !o))} className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-[12.5px] text-white/45 hover:bg-white/[0.04] hover:text-white/80">
          <Plus className="h-3.5 w-3.5" /> {label ?? tr("add.label")}
        </button>
      )}
      <Popover open={open} onClose={() => setOpen(false)} className="left-0 top-full mt-1.5 flex w-[min(460px,86vw)] gap-1.5 p-1.5">
        <div className="min-w-0 flex-1">
          <label className="flex items-center gap-2 rounded-lg border border-white/[0.06] bg-black/30 px-2">
            <Search className="h-3.5 w-3.5 text-white/30" />
            <input
              role="combobox"
              aria-label={tr("add.toMessage")}
              autoFocus
              value={q}
              onChange={e => setQ(e.target.value)}
              onKeyDown={e => {
                if (e.key === "Enter") {
                  const k = list.find(k => !availability(msg, inContainer, k))
                  if (k) pick(k)
                }
              }}
              placeholder={tr("add.find")}
              className="h-8 flex-1 bg-transparent text-[13px] outline-none placeholder:text-white/30"
            />
          </label>
          <div role="listbox" className="mt-1 max-h-[320px] overflow-y-auto">
            {groups.map(g => (
              <div key={g.title} role="group" aria-label={tr(`group.${g.title}`)} className="pt-1.5">
                <p className="px-2 pb-1 text-[10.5px] font-medium uppercase tracking-wide text-white/30">{tr(`group.${g.title}`)}</p>
                {g.items.map(k => {
                  const off = availability(msg, inContainer, k)
                  const Icon = k.icon
                  return (
                    <button
                      role="option"
                      aria-disabled={Boolean(off)}
                      key={k.type}
                      onMouseEnter={() => setHover(k.type)}
                      onClick={() => pick(k)}
                      className={cn("flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-[13px]", off ? "cursor-not-allowed text-white/25" : "text-white/85 hover:bg-white/[0.06]")}
                    >
                      <Icon className="h-4 w-4 shrink-0 opacity-70" />
                      {tr(`kind.${k.type}`)}
                    </button>
                  )
                })}
              </div>
            ))}
            {!list.length && <p className="px-2 py-4 text-center text-xs text-white/35">{tr("add.nothing")}</p>}
          </div>
          {disabledNote && <p className="border-t border-white/[0.06] px-2 pt-1.5 text-[11px] text-white/35">{tr(disabledNote)}</p>}
        </div>
        {shown && (
          <div className="hidden w-[170px] shrink-0 flex-col rounded-lg border border-white/[0.05] bg-black/25 p-2.5 sm:flex">
            <PartIllustration type={shown.type} />
            <p className="mt-2.5 text-[13px] font-medium">{tr(`kind.${shown.type}`)}</p>
            <p className="mt-0.5 text-[11.5px] leading-snug text-white/45">{tr(`kind.${shown.type}.d`)}</p>
          </div>
        )}
      </Popover>
    </div>
  )
}

/** Dibujito de cada parte en el menú Add. */
function PartIllustration({ type }: { type: Kind }) {
  const tr = useMessages(builderMessages)
  const bar = (w: string, o = "bg-white/15") => <span className={cn("block h-1.5 rounded-full", o)} style={{ width: w }} />
  const box = "rounded-md border border-white/10 bg-white/[0.03] p-2"
  return (
    <div className="grid h-[84px] place-items-center rounded-md bg-[#313338] p-2.5">
      {type === "embed" && (
        <div className="w-full space-y-1 rounded border-l-[3px] border-brand-400 bg-[#2b2d31] p-2">
          {bar("50%", "bg-white/40")}
          {bar("90%")}
          {bar("70%")}
        </div>
      )}
      {type === "button" && <span className="rounded bg-[#248046] px-3 py-1 text-[10px] font-medium">{tr("btn.button")}</span>}
      {type === "text" && <div className="w-full space-y-1">{[bar("90%"), bar("75%"), bar("55%")]}</div>}
      {type === "section" && (
        <div className="flex w-full items-center gap-2">
          <div className="flex-1 space-y-1">
            {bar("90%")}
            {bar("60%")}
          </div>
          <span className="h-8 w-8 rounded bg-white/15" />
        </div>
      )}
      {type === "gallery" && (
        <div className="grid w-full grid-cols-3 gap-1">
          {[0, 1, 2].map(i => (
            <span key={i} className="h-7 rounded bg-white/15" />
          ))}
        </div>
      )}
      {type === "container" && (
        <div className={cn(box, "w-full space-y-1 border-l-[3px] border-l-brand-400")}>
          {bar("80%")}
          {bar("55%")}
        </div>
      )}
      {type === "separator" && (
        <div className="w-full space-y-2">
          {bar("70%")}
          <span className="block h-px bg-white/25" />
          {bar("50%")}
        </div>
      )}
      {type === "buttons" && (
        <div className="flex gap-1">
          <span className="rounded bg-[#5865f2] px-2 py-1 text-[9px]">{tr("ill.one")}</span>
          <span className="rounded bg-[#4e5058] px-2 py-1 text-[9px]">{tr("ill.two")}</span>
        </div>
      )}
      {type === "select" && (
        <div className="flex w-full items-center justify-between rounded border border-black/30 bg-black/20 px-2 py-1 text-[9px] text-white/40">
          {tr("select.make")} <ChevronDown className="h-3 w-3" />
        </div>
      )}
    </div>
  )
}

/* ───────────── marco de una parte (selección, barra y arrastre) ───────────── */

function PartShell({ id, tools, children, className, inline = false }: { id: string; tools?: ReactNode; children: ReactNode; className?: string; inline?: boolean }) {
  const { msg, edit, selected, select, problems, dragging, setDragging } = useEditor()
  const [over, setOver] = useState<"before" | "after" | null>(null)
  const tr = useMessages(builderMessages)
  const at = locate(msg, id)
  const isSel = selected === id
  const bad = problems.has(id)

  const move = (d: number) =>
    edit(m => {
      const a = locate(m, id)
      if (!a) return
      const j = a.index + d
      if (j < 0 || j >= a.list.length) return
      const [x] = a.list.splice(a.index, 1)
      a.list.splice(j, 0, x)
    })

  const sameList = (other: string | null) => {
    if (!other || other === id) return false
    const a = locate(msg, other)
    return Boolean(a && at && a.list === at.list)
  }

  return (
    <div
      id={`part-${id}`}
      data-part={id}
      onClick={e => (e.stopPropagation(), select(id))}
      onDragOver={e => {
        if (!sameList(dragging)) return
        e.preventDefault()
        const r = e.currentTarget.getBoundingClientRect()
        setOver(inline ? (e.clientX < r.left + r.width / 2 ? "before" : "after") : e.clientY < r.top + r.height / 2 ? "before" : "after")
      }}
      onDragLeave={() => setOver(null)}
      onDrop={e => {
        e.preventDefault()
        const from = dragging
        const pos = over
        setOver(null)
        setDragging(null)
        if (!from || !sameList(from)) return
        edit(m => {
          const a = locate(m, from)
          const b = locate(m, id)
          if (!a || !b) return
          const [x] = a.list.splice(a.index, 1)
          const target = locate(m, id)!.index + (pos === "after" ? 1 : 0)
          b.list.splice(target, 0, x)
        })
      }}
      className={cn(
        "relative rounded-lg outline-none transition-[box-shadow,opacity]",
        isSel ? "z-30 !mb-12 ring-1 ring-brand-300/70" : bad ? "ring-1 ring-red-400/40" : "hover:ring-1 hover:ring-white/15",
        dragging === id && "opacity-40",
        className,
      )}
    >
      {over && <span className={cn("pointer-events-none absolute z-40 rounded-full bg-brand-300", inline ? "inset-y-0 w-0.5" : "inset-x-0 h-0.5", over === "before" ? (inline ? "-left-1" : "-top-1") : inline ? "-right-1" : "-bottom-1")} />}
      {children}
      {isSel && at && (
        <Toolbar>
          <Tool
            label={tr("tool.drag")}
            draggable
            onDragStart={e => {
              e.dataTransfer.effectAllowed = "move"
              e.dataTransfer.setData("text/plain", id)
              setDragging(id)
            }}
            onDragEnd={() => setDragging(null)}
          >
            <GripVertical className="h-3.5 w-3.5" />
          </Tool>
          {tools && (
            <>
              <ToolSep />
              {tools}
            </>
          )}
          <ToolSep />
          <Tool label={tr("tool.up")} onClick={() => move(-1)} disabled={at.index === 0}>
            {inline ? <ArrowUp className="h-3.5 w-3.5 -rotate-90" /> : <ArrowUp className="h-3.5 w-3.5" />}
          </Tool>
          <Tool label={tr("tool.down")} onClick={() => move(1)} disabled={at.index === at.list.length - 1}>
            {inline ? <ArrowDown className="h-3.5 w-3.5 -rotate-90" /> : <ArrowDown className="h-3.5 w-3.5" />}
          </Tool>
          <Tool
            label={tr("tool.duplicate")}
            onClick={() =>
              edit(m => {
                const a = locate(m, id)
                if (a) a.list.splice(a.index + 1, 0, cloneWithIds(a.list[a.index]))
              })
            }
          >
            <Copy className="h-3.5 w-3.5" />
          </Tool>
          <Tool
            label={tr("tool.delete")}
            danger
            onClick={() => {
              edit(m => {
                const a = locate(m, id)
                if (a) a.list.splice(a.index, 1)
              })
              select(null)
            }}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Tool>
        </Toolbar>
      )}
    </div>
  )
}

/** Cambia una parte en el borrador. */
function usePatch<T extends Part | Child>(id: string) {
  const { edit } = useEditor()
  return (fn: (p: T) => void, merge = true) =>
    edit(
      m => {
        const p = findPart(m, id) as T | null
        if (p) fn(p)
      },
      merge ? { merge: id } : undefined,
    )
}

/* ───────────── botones ───────────── */

const STYLE_DOTS: { style: Btn["style"]; color: string }[] = [
  { style: "blurple", color: "#5865f2" },
  { style: "gray", color: "#4e5058" },
  { style: "green", color: "#248046" },
  { style: "red", color: "#da373c" },
]

/** Botón editable: la etiqueta se escribe encima, el resto va en la barra. */
function ButtonEditor({ b, onChange, selected }: { b: Btn; onChange: (fn: (b: Btn) => void) => void; selected: boolean }) {
  const tr = useMessages(builderMessages)
  const width = Math.max(4, (b.label || tr("btn.button")).length + 1)
  return (
    <span className={cn("inline-flex h-8 items-center gap-1.5 rounded-[8px] px-3 text-[14px] font-medium", BUTTON_STYLES[b.style], b.disabled && "opacity-50")}>
      {b.emoji && <span>{b.emoji}</span>}
      {selected ? (
        <input
          autoFocus
          value={b.label}
          placeholder={tr("btn.button")}
          maxLength={80}
          onChange={e => onChange(x => void (x.label = e.target.value))}
          style={{ width: `${width}ch` }}
          className="bg-transparent text-center outline-none placeholder:text-white/40"
        />
      ) : (
        <span className={cn(!b.label && "text-white/40")}>{b.label ? preview(b.label) : b.emoji ? "" : tr("btn.button")}</span>
      )}
      {b.style === "link" && <ExternalLink className="h-3.5 w-3.5 opacity-80" />}
    </span>
  )
}

/** Herramientas de un botón (estilo, emoji, enlace, respuesta). */
function ButtonTools({ b, onChange }: { b: Btn; onChange: (fn: (b: Btn) => void) => void }) {
  const [open, setOpen] = useState<"emoji" | "link" | "reply" | null>(null)
  const tr = useMessages(builderMessages)
  return (
    <>
      <span className="relative">
        <Tool label={tr("select.emoji")} active={open === "emoji"} onClick={() => setOpen(open === "emoji" ? null : "emoji")}>
          <Smile className="h-3.5 w-3.5" />
        </Tool>
        <Popover open={open === "emoji"} onClose={() => setOpen(null)} className="left-0 top-full mt-2 w-[240px]">
          <Input autoFocus value={b.emoji} onChange={v => onChange(x => void (x.emoji = v || undefined))} placeholder={tr("btn.emojiPlaceholder")} onEnter={() => setOpen(null)} />
        </Popover>
      </span>
      {STYLE_DOTS.map(s => (
        <Tool key={s.style} label={tr(`style.${s.style}`)} onClick={() => onChange(x => void ((x.style = s.style), delete x.url))} active={b.style === s.style}>
          <span className={cn("h-3.5 w-3.5 rounded-full", b.style === s.style && "ring-2 ring-white/70 ring-offset-1 ring-offset-[#151517]")} style={{ background: s.color }} />
        </Tool>
      ))}
      <span className="relative">
        <Tool label={tr("btn.openLink")} active={b.style === "link"} onClick={() => setOpen(open === "link" ? null : "link")}>
          <Link2 className="h-3.5 w-3.5" />
        </Tool>
        <Popover open={open === "link"} onClose={() => setOpen(null)} className="left-0 top-full mt-2 w-[260px]">
          <Input
            autoFocus
            value={b.url}
            onChange={v => onChange(x => void ((x.url = v), (x.style = v ? "link" : x.style === "link" ? "gray" : x.style), delete x.reply))}
            placeholder="https://"
            icon={<Link2 className="h-3.5 w-3.5" />}
            onEnter={() => setOpen(null)}
          />
        </Popover>
      </span>
      <span className="relative">
        <Tool label={tr("btn.reply")} active={Boolean(b.reply)} onClick={() => setOpen(open === "reply" ? null : "reply")}>
          <MessageSquare className="h-3.5 w-3.5" />
        </Tool>
        <Popover open={open === "reply"} onClose={() => setOpen(null)} className="left-0 top-full mt-2 w-[280px]">
          <Input
            autoFocus
            value={b.reply}
            onChange={v => onChange(x => void ((x.reply = v || undefined), x.style === "link" && ((x.style = "gray"), delete x.url)))}
            placeholder={tr("btn.reply")}
            icon={<MessageSquare className="h-3.5 w-3.5" />}
            onEnter={() => setOpen(null)}
          />
          <p className="px-1 pt-1.5 text-[11px] text-white/35">{tr("btn.replyHint")}</p>
        </Popover>
      </span>
      <Tool label={b.disabled ? tr("btn.enable") : tr("btn.disable")} active={b.disabled} onClick={() => onChange(x => void (x.disabled = !x.disabled))}>
        <Ban className="h-3.5 w-3.5" />
      </Tool>
    </>
  )
}

/* ───────────── piezas V2 ───────────── */

function Thumb({ url, onPick }: { url?: string; onPick: () => void }) {
  const src = url ? preview(url) : ""
  return (
    <button onClick={e => (e.stopPropagation(), onPick())} className="grid h-[85px] w-[85px] shrink-0 place-items-center overflow-hidden rounded-lg bg-white/[0.06] text-white/30 hover:bg-white/[0.09]">
      {/^https?:|^\//.test(src) ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="h-full w-full object-cover" />
      ) : (
        <ImageIcon className="h-5 w-5" />
      )}
    </button>
  )
}

function TextPart({ c }: { c: Extract<Child, { type: "text" | "section" }> }) {
  const patch = usePatch<Extract<Child, { type: "text" | "section" }>>(c.id)
  const { selected } = useEditor()
  const [pick, setPick] = useState(false)
  const [btnSel, setBtnSel] = useState(false)
  const isSection = c.type === "section"
  const tr = useMessages(builderMessages)

  const tools = (
    <>
      <span className="relative">
        <Tool label={isSection && !c.button ? tr("part.changePicture") : tr("part.pictureBeside")} active={isSection && !c.button} onClick={() => setPick(true)}>
          <ImagePlus className="h-3.5 w-3.5" />
        </Tool>
      </span>
      <Tool
        label={isSection && c.button ? tr("part.removeButton") : tr("part.buttonBeside")}
        active={isSection && Boolean(c.button)}
        onClick={() =>
          patch(p => {
            if (p.type === "section" && p.button) Object.assign(p, { type: "text", button: undefined, thumbnail: undefined })
            else Object.assign(p, { type: "section", button: newButton(), thumbnail: undefined })
          }, false)
        }
      >
        <RectangleHorizontal className="h-3.5 w-3.5" />
      </Tool>
      {isSection && (
        <Tool label={tr("part.justText")} onClick={() => patch(p => void Object.assign(p, { type: "text", button: undefined, thumbnail: undefined }), false)}>
          <Type className="h-3.5 w-3.5" />
        </Tool>
      )}
    </>
  )

  return (
    <PartShell id={c.id} tools={tools} className="-mx-1 px-1 py-0.5">
      <div className="flex items-start gap-3">
        <RichText value={c.content} autoFocus={selected === c.id && !c.content} onChange={v => patch(p => void (p.content = v))} placeholder={isSection ? tr("part.text1") : tr("part.text")} className="min-w-0 flex-1" />
        {isSection && c.button && (
          <span onClick={e => (e.stopPropagation(), setBtnSel(true))}>
            <ButtonEditor b={c.button} selected={selected === c.id && btnSel} onChange={fn => patch(p => p.type === "section" && p.button && fn(p.button))} />
          </span>
        )}
        {isSection && !c.button && <Thumb url={c.thumbnail} onPick={() => setPick(true)} />}
      </div>
      {isSection && c.button && selected === c.id && (
        <div className="mt-1 flex justify-end" onClick={e => e.stopPropagation()}>
          <div className="flex items-center gap-0.5 rounded-lg border border-white/[0.06] bg-black/30 p-0.5">
            <ButtonTools b={c.button} onChange={fn => patch(p => p.type === "section" && p.button && fn(p.button))} />
          </div>
        </div>
      )}
      <ImagePicker
        open={pick}
        onClose={() => setPick(false)}
        value={isSection ? c.thumbnail : ""}
        onChange={v => patch(p => void Object.assign(p, { type: "section", thumbnail: v, button: undefined }), false)}
        onRemove={() => patch(p => void Object.assign(p, { type: "text", thumbnail: undefined }), false)}
        className="right-0 top-full mt-12"
      />
    </PartShell>
  )
}

function GalleryPart({ c }: { c: Extract<Child, { type: "gallery" }> }) {
  const patch = usePatch<typeof c>(c.id)
  const [pick, setPick] = useState<string | null>(null)
  const tr = useMessages(builderMessages)
  const items = c.items
  const tools = (
    <Tool label={tr("gallery.add")} disabled={items.length >= 10} onClick={() => patch(p => void p.items.push({ id: uid(), url: "" }), false)}>
      <ImagePlus className="h-3.5 w-3.5" />
    </Tool>
  )
  return (
    <PartShell id={c.id} tools={tools} className="w-fit max-w-full">
      <div className={cn("grid max-w-[420px] gap-1 overflow-hidden rounded-lg", items.length === 1 ? "grid-cols-1" : items.length === 2 || items.length === 4 ? "grid-cols-2" : "grid-cols-3")}>
        {items.map(it => {
          const src = preview(it.url)
          return (
            <div key={it.id} className="group/img relative">
              <button
                onClick={e => (e.stopPropagation(), setPick(it.id))}
                className={cn("grid w-full place-items-center overflow-hidden bg-white/[0.06] text-white/30 hover:bg-white/[0.09]", items.length === 1 ? "min-h-[200px] min-w-[200px]" : "aspect-square min-w-[90px]")}
              >
                {/^https?:|^\//.test(src) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={src} alt="" className="h-full max-h-[300px] w-full object-cover" />
                ) : (
                  <ImageIcon className="h-5 w-5" />
                )}
              </button>
              {items.length > 1 && (
                <button
                  aria-label={tr("gallery.remove")}
                  onClick={e => (e.stopPropagation(), patch(p => void (p.items = p.items.filter(x => x.id !== it.id)), false))}
                  className="absolute right-1 top-1 hidden rounded-md bg-black/70 p-0.5 text-white/70 hover:text-white group-hover/img:block"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
              <ImagePicker
                open={pick === it.id}
                onClose={() => setPick(null)}
                value={it.url}
                onChange={v => patch(p => void (p.items.find(x => x.id === it.id)!.url = v), false)}
                className="left-0 top-full mt-1"
              />
            </div>
          )
        })}
      </div>
    </PartShell>
  )
}

function SeparatorPart({ c }: { c: Extract<Child, { type: "separator" }> }) {
  const tr = useMessages(builderMessages)
  const patch = usePatch<typeof c>(c.id)
  const tools = (
    <>
      <Tool label={c.divider ? tr("sep.hide") : tr("sep.show")} active={c.divider} onClick={() => patch(p => void (p.divider = !p.divider), false)}>
        <Minus className="h-3.5 w-3.5" />
      </Tool>
      <Tool label={c.spacing === "large" ? tr("sep.small") : tr("sep.large")} active={c.spacing === "large"} onClick={() => patch(p => void (p.spacing = p.spacing === "large" ? "small" : "large"), false)}>
        <ChevronsUpDown className="h-3.5 w-3.5" />
      </Tool>
    </>
  )
  return (
    <PartShell id={c.id} tools={tools} className={cn("max-w-[520px]", c.spacing === "large" ? "py-3" : "py-1.5")}>
      <div className={cn("h-px", c.divider ? "bg-[#3f4147]" : "border-t border-dashed border-white/10")} />
    </PartShell>
  )
}

function ButtonsPart({ c }: { c: Extract<Child, { type: "buttons" }> }) {
  const patch = usePatch<typeof c>(c.id)
  const { selected, select } = useEditor()
  const tr = useMessages(builderMessages)
  const [active, setActive] = useState(c.buttons[0]?.id)
  const isSel = selected === c.id
  const cur = c.buttons.find(b => b.id === active) ?? c.buttons[0]
  const change = (id: string) => (fn: (b: Btn) => void) => patch(p => {
    const b = p.buttons.find(x => x.id === id)
    if (b) fn(b)
  })

  const tools = cur && (
    <>
      <ButtonTools b={cur} onChange={change(cur.id)} />
      <ToolSep />
      <Tool label={tr("buttons.add")} disabled={c.buttons.length >= 5} onClick={() => {
        const b = newButton()
        patch(p => void p.buttons.push(b), false)
        setActive(b.id)
      }}>
        <Plus className="h-3.5 w-3.5" />
      </Tool>
      {c.buttons.length > 1 && (
        <Tool label={tr("buttons.remove")} danger onClick={() => patch(p => void (p.buttons = p.buttons.filter(b => b.id !== cur.id)), false)}>
          <X className="h-3.5 w-3.5" />
        </Tool>
      )}
    </>
  )
  return (
    <PartShell id={c.id} tools={tools} className="w-fit max-w-full p-0.5">
      <div className="flex flex-wrap gap-2">
        {c.buttons.map(b => (
          <span key={b.id} onClick={e => (e.stopPropagation(), select(c.id), setActive(b.id))} className={cn("rounded-[9px]", isSel && b.id === cur?.id && "ring-1 ring-white/50 ring-offset-1 ring-offset-[#313338]")}>
            <ButtonEditor b={b} selected={isSel && b.id === cur?.id} onChange={change(b.id)} />
          </span>
        ))}
      </div>
    </PartShell>
  )
}

function SelectPart({ c }: { c: Extract<Child, { type: "select" }> }) {
  const patch = usePatch<typeof c>(c.id)
  const { selected } = useEditor()
  const isSel = selected === c.id
  const [openOpt, setOpenOpt] = useState<string | null>(null)
  const tr = useMessages(builderMessages)
  const noReply = !c.options.some(o => o.reply)
  return (
    <PartShell id={c.id} className="max-w-[440px]">
      <div className="flex h-10 items-center justify-between rounded-[8px] border border-black/30 bg-[#1e1f22]/70 px-3 text-[14px] text-[#949ba4]">
        {c.placeholder ? preview(c.placeholder) : tr("select.make")}
        <ChevronDown className="h-4 w-4" />
      </div>
      {isSel && (
        <div onClick={e => e.stopPropagation()} className="relative z-40 mt-2 w-[min(400px,100%)] rounded-xl border border-white/[0.08] bg-[#151517] shadow-2xl shadow-black/60">
          <div className="space-y-2 border-b border-white/[0.06] p-2.5">
            <div className="flex items-center gap-2">
              <span className="w-[86px] text-[11.5px] text-white/45">{tr("select.placeholder")}</span>
              <Input autoFocus value={c.placeholder} onChange={v => patch(p => void (p.placeholder = v))} placeholder={tr("select.make")} className="flex-1" />
            </div>
            <div className="flex items-center gap-2 text-[11.5px] text-white/45">
              <span className="w-[86px]">{tr("select.canPick")}</span>
              <input
                type="number"
                min={1}
                max={c.options.length}
                value={c.max}
                onChange={e => patch(p => void ((p.max = Math.min(Math.max(1, Number(e.target.value) || 1), Math.max(1, p.options.length))), (p.min = Math.min(p.min, p.max))))}
                className="w-10 rounded-md border border-white/[0.08] bg-black/30 px-1 py-0.5 text-center text-white/85 outline-none"
              />
              <span>{c.max === 1 ? tr("select.withOne") : tr("select.options")}</span>
              <label className="ml-auto flex items-center gap-1.5">
                {tr("select.disabled")}
                <button
                  role="switch"
                  aria-checked={c.disabled}
                  onClick={() => patch(p => void (p.disabled = !p.disabled), false)}
                  className={cn("relative h-4 w-7 rounded-full transition", c.disabled ? "bg-brand-500" : "bg-white/15")}
                >
                  <span className={cn("absolute top-0.5 h-3 w-3 rounded-full bg-white transition-all", c.disabled ? "left-3.5" : "left-0.5")} />
                </button>
              </label>
            </div>
            {noReply && <p className="text-[11px] text-white/35">{tr("select.noReply")}</p>}
          </div>
          <div className="max-h-[260px] overflow-y-auto p-1.5">
            {c.options.map(o => (
              <div key={o.id} className="rounded-lg hover:bg-white/[0.03]">
                <button onClick={() => setOpenOpt(openOpt === o.id ? null : o.id)} className="flex w-full items-center gap-2.5 px-2 py-1.5 text-left">
                  <span className="grid h-6 w-6 place-items-center rounded-md bg-white/[0.05] text-[13px]">{o.emoji || <Smile className="h-3.5 w-3.5 text-white/30" />}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-medium">{o.label || tr("select.option")}</span>
                    <span className="block truncate text-[11px] text-white/35">{o.description || tr("select.description")}</span>
                  </span>
                  {o.reply && <MessageSquare className="h-3.5 w-3.5 text-brand-300" />}
                </button>
                {openOpt === o.id && (
                  <div className="grid gap-1.5 px-2 pb-2">
                    <Input value={o.label} onChange={v => patch(p => void (p.options.find(x => x.id === o.id)!.label = v))} placeholder={tr("select.label")} />
                    <Input value={o.description} onChange={v => patch(p => void (p.options.find(x => x.id === o.id)!.description = v || undefined))} placeholder={tr("select.description")} />
                    <Input value={o.emoji} onChange={v => patch(p => void (p.options.find(x => x.id === o.id)!.emoji = v || undefined))} placeholder={tr("select.emoji")} />
                    <Input value={o.reply} onChange={v => patch(p => void (p.options.find(x => x.id === o.id)!.reply = v || undefined))} placeholder={tr("select.reply")} icon={<MessageSquare className="h-3.5 w-3.5" />} />
                    {c.options.length > 1 && (
                      <button onClick={() => patch(p => void (p.options = p.options.filter(x => x.id !== o.id)), false)} className="w-fit rounded-md px-1.5 py-0.5 text-[11.5px] text-red-300/80 hover:bg-red-500/10">
                        {tr("select.removeOption")}
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between border-t border-white/[0.06] px-2.5 py-2">
            <button
              disabled={c.options.length >= 25}
              onClick={() => {
                const id = uid()
                patch(p => void p.options.push({ id, label: `Option ${p.options.length + 1}` }), false)
                setOpenOpt(id)
              }}
              className="inline-flex items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 text-[12px] hover:bg-white/[0.08] disabled:opacity-40"
            >
              <Plus className="h-3 w-3" /> {tr("select.addOption")}
            </button>
            <span className="text-[11px] text-white/35">{tr("select.of", { count: c.options.length })}</span>
          </div>
        </div>
      )}
    </PartShell>
  )
}

function ContainerPart({ c }: { c: Container }) {
  const patch = usePatch<Container>(c.id)
  const { selected } = useEditor()
  const [color, setColor] = useState(false)
  const tr = useMessages(builderMessages)
  const inside = selected === c.id || c.children.some(x => x.id === selected)
  const tools = (
    <>
      <span className="relative">
        <Tool label={tr("container.accent")} active={color} onClick={() => setColor(o => !o)}>
          <span className="h-3.5 w-3.5 rounded-full border border-white/20" style={{ background: c.color || "transparent" }} />
        </Tool>
        <ColorPicker open={color} onClose={() => setColor(false)} value={c.color} onChange={v => patch(p => void (p.color = v))} className="left-0 top-full mt-2" />
      </span>
      <Tool label={c.spoiler ? tr("container.notSpoiler") : tr("container.spoiler")} active={c.spoiler} onClick={() => patch(p => void (p.spoiler = !p.spoiler), false)}>
        <EyeOff className="h-3.5 w-3.5" />
      </Tool>
    </>
  )
  return (
    <PartShell id={c.id} tools={tools} className="max-w-[540px]">
      <div className={cn("space-y-2 rounded-lg border border-[#3f4147]/60 bg-[#393a41] p-3.5", c.spoiler && "bg-[#393a41]/60")} style={{ borderLeft: c.color ? `4px solid ${c.color}` : undefined }}>
        {c.children.map(x => (
          <ChildPart key={x.id} c={x} />
        ))}
        {!c.children.length && <p className="text-[13px] text-white/30">{tr("container.empty")}</p>}
        {inside && <AddMenu containerId={c.id} label={tr("add.toContainer")} />}
      </div>
    </PartShell>
  )
}

export function ChildPart({ c }: { c: Child }) {
  switch (c.type) {
    case "text":
    case "section":
      return <TextPart c={c} />
    case "gallery":
      return <GalleryPart c={c} />
    case "separator":
      return <SeparatorPart c={c} />
    case "buttons":
      return <ButtonsPart c={c} />
    case "select":
      return <SelectPart c={c} />
  }
}

/* ───────────── embed ───────────── */

function EmbedPart({ e }: { e: Embed }) {
  const patch = usePatch<Embed>(e.id)
  const [pick, setPick] = useState<"author" | "thumbnail" | "image" | "footer" | null>(null)
  const [color, setColor] = useState(false)
  const tr = useMessages(builderMessages)
  const img = (u?: string) => {
    const s = u ? preview(u) : ""
    return /^https?:|^\//.test(s) ? s : ""
  }
  const tools = (
    <>
      <span className="relative">
        <Tool label={tr("embed.color")} active={color} onClick={() => setColor(o => !o)}>
          <Palette className="h-3.5 w-3.5" />
        </Tool>
        <ColorPicker open={color} onClose={() => setColor(false)} value={e.color} onChange={v => patch(p => void (p.color = v))} className="left-0 top-full mt-2" />
      </span>
      <Tool label={tr("embed.addField")} disabled={e.fields.length >= 25} onClick={() => patch(p => void p.fields.push({ id: uid(), name: "", value: "", inline: true }), false)}>
        <ListPlus className="h-3.5 w-3.5" />
      </Tool>
      <span className="relative">
        <Tool label={tr("embed.thumbnail")} active={Boolean(e.thumbnail)} onClick={() => setPick("thumbnail")}>
          <ImagePlus className="h-3.5 w-3.5" />
        </Tool>
      </span>
      <span className="relative">
        <Tool label={tr("embed.bigPicture")} active={Boolean(e.image)} onClick={() => setPick("image")}>
          <ImageIcon className="h-3.5 w-3.5" />
        </Tool>
      </span>
      <Tool label={e.timestamp ? tr("embed.hideTime") : tr("embed.showTime")} active={e.timestamp} onClick={() => patch(p => void (p.timestamp = !p.timestamp), false)}>
        <Clock className="h-3.5 w-3.5" />
      </Tool>
    </>
  )

  return (
    <PartShell id={e.id} tools={tools} className="max-w-[540px]">
      <div className="grid grid-cols-[1fr_auto] gap-x-3 rounded-[4px] border-l-4 bg-[#2b2d31] p-3 pr-4" style={{ borderLeftColor: e.color || "#1e1f22" }}>
        <div className="min-w-0 space-y-1.5">
          <div className="flex items-center gap-2">
            <button onClick={ev => (ev.stopPropagation(), setPick("author"))} className="grid h-6 w-6 shrink-0 place-items-center overflow-hidden rounded-full bg-white/[0.06] text-white/30 hover:bg-white/10" aria-label={tr("embed.authorPicture")}>
              {img(e.author?.icon) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={img(e.author?.icon)} alt="" className="h-full w-full object-cover" />
              ) : (
                <ImageIcon className="h-3 w-3" />
              )}
            </button>
            <AutoText single value={e.author?.name ?? ""} onChange={v => patch(p => void (p.author = { ...(p.author ?? {}), name: v }))} placeholder={tr("embed.author")} className="text-[13px] font-semibold" />
          </div>
          <AutoText single value={e.title ?? ""} onChange={v => patch(p => void (p.title = v))} placeholder={tr("embed.title")} className={cn("text-[15px] font-semibold", e.url ? "text-[#00a8fc]" : "text-white")} maxLength={256} />
          <RichText value={e.description ?? ""} onChange={v => patch(p => void (p.description = v))} placeholder={tr("embed.description")} className="text-[14px]" />
          {e.fields.length > 0 && (
            <div className="grid grid-cols-3 gap-2 pt-1">
              {e.fields.map(f => (
                <div key={f.id} className={cn("group/field relative rounded-md hover:bg-black/10", f.inline ? "col-span-1" : "col-span-3")}>
                  <AutoText single value={f.name} onChange={v => patch(p => void (p.fields.find(x => x.id === f.id)!.name = v))} placeholder={tr("embed.name")} className="text-[13px] font-semibold" />
                  <AutoText value={f.value} onChange={v => patch(p => void (p.fields.find(x => x.id === f.id)!.value = v))} placeholder={tr("embed.value")} className="text-[13.5px]" />
                  <span className="absolute -top-2 right-0 hidden gap-0.5 rounded-md border border-white/[0.08] bg-[#151517] p-0.5 group-hover/field:flex">
                    <button onClick={() => patch(p => void (p.fields.find(x => x.id === f.id)!.inline = !f.inline), false)} className="rounded px-1 text-[10px] text-white/60 hover:bg-white/10" title={tr("embed.inlineTitle")}>
                      {f.inline ? tr("embed.inline") : tr("embed.full")}
                    </button>
                    <button onClick={() => patch(p => void (p.fields = p.fields.filter(x => x.id !== f.id)), false)} className="rounded px-0.5 text-white/50 hover:bg-red-500/20 hover:text-red-200" aria-label={tr("embed.removeField")}>
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                </div>
              ))}
            </div>
          )}
          {e.image !== undefined && e.image !== "" && (
            <button onClick={ev => (ev.stopPropagation(), setPick("image"))} className="mt-2 grid min-h-[120px] w-full place-items-center overflow-hidden rounded-md bg-white/[0.05] text-white/30">
              {img(e.image) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={img(e.image)} alt="" className="max-h-[300px] w-full object-cover" />
              ) : (
                <ImageIcon className="h-5 w-5" />
              )}
            </button>
          )}
          <div className="flex items-center gap-2 pt-1 text-[12px] text-[#b5bac1]">
            <button onClick={ev => (ev.stopPropagation(), setPick("footer"))} className="grid h-5 w-5 shrink-0 place-items-center overflow-hidden rounded-full bg-white/[0.06] text-white/30 hover:bg-white/10" aria-label={tr("embed.footerPicture")}>
              {img(e.footer?.icon) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={img(e.footer?.icon)} alt="" className="h-full w-full object-cover" />
              ) : (
                <ImageIcon className="h-2.5 w-2.5" />
              )}
            </button>
            <AutoText single value={e.footer?.text ?? ""} onChange={v => patch(p => void (p.footer = { ...(p.footer ?? {}), text: v }))} placeholder={tr("embed.footer")} className="w-auto flex-1 text-[12px]" />
            {e.timestamp && <span className="shrink-0">• {tr("embed.today", { time: "10:31 AM" })}</span>}
          </div>
        </div>
        {e.thumbnail ? (
          <button onClick={ev => (ev.stopPropagation(), setPick("thumbnail"))} className="h-20 w-20 overflow-hidden rounded-md bg-white/[0.05]">
            {img(e.thumbnail) ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={img(e.thumbnail)} alt="" className="h-full w-full object-cover" />
            ) : (
              <ImageIcon className="m-auto h-5 w-5 text-white/30" />
            )}
          </button>
        ) : (
          <span />
        )}
      </div>
      <ImagePicker
        open={pick !== null}
        onClose={() => setPick(null)}
        value={pick === "author" ? e.author?.icon : pick === "footer" ? e.footer?.icon : pick ? e[pick] : ""}
        onChange={v =>
          patch(p => {
            if (pick === "author") p.author = { name: p.author?.name ?? "", icon: v }
            else if (pick === "footer") p.footer = { text: p.footer?.text ?? "", icon: v }
            else if (pick) p[pick] = v
          }, false)
        }
        onRemove={() =>
          patch(p => {
            if (pick === "author" && p.author) p.author.icon = undefined
            else if (pick === "footer" && p.footer) p.footer.icon = undefined
            else if (pick === "image") p.image = undefined
            else if (pick === "thumbnail") p.thumbnail = undefined
          }, false)
        }
        className="left-4 top-10"
      />
    </PartShell>
  )
}

function ClassicButton({ id, b }: { id: string; b: Btn }) {
  const patch = usePatch<Extract<Part, { type: "button" }>>(id)
  const { selected } = useEditor()
  const change = (fn: (b: Btn) => void) => patch(p => fn(p.button))
  return (
    <PartShell id={id} inline tools={<ButtonTools b={b} onChange={change} />} className="w-fit">
      <ButtonEditor b={b} selected={selected === id} onChange={change} />
    </PartShell>
  )
}

/* ───────────── mensaje completo ───────────── */

export function MessageCanvas() {
  const { msg, edit, select } = useEditor()
  const site = useSite()
  const tr = useMessages(builderMessages)
  const lang = useLocale()
  const v2 = isV2(msg)
  const buttons = msg.parts.filter((p): p is Extract<Part, { type: "button" }> => p.type === "button")
  const time = useMemo(() => new Date().toLocaleTimeString(lang === "es" ? "es-419" : "en-US", { hour: "numeric", minute: "2-digit" }), [lang])
  const ref = useRef<HTMLDivElement>(null)

  return (
    <div ref={ref} className="flex gap-3 font-sans text-[15px] leading-[1.375] text-[#dbdee1]" onClick={() => select(null)}>
      <BotAvatar size={40} />
      <div className="min-w-0 flex-1 space-y-1.5 pb-24">
        <div className="flex items-center gap-1.5">
          <span className="font-medium text-white">{site.name}</span>
          <span className="inline-flex items-center gap-0.5 rounded bg-[#5865f2] px-1 text-[10px] font-semibold leading-[15px] text-white">✓ APP</span>
          <span className="text-xs text-[#949ba4]">{time}</span>
        </div>
        {!v2 && (
          <div onClick={e => e.stopPropagation()} className="-mx-1 rounded-md px-1 hover:bg-white/[0.02]">
            <RichText value={msg.content} onChange={v => edit(d => void (d.content = v), { merge: "content" })} placeholder={tr("edit.message")} />
          </div>
        )}
        {msg.parts
          .filter(p => p.type !== "button")
          .map(p =>
            p.type === "container" ? <ContainerPart key={p.id} c={p} /> : p.type === "embed" ? <EmbedPart key={p.id} e={p} /> : <ChildPart key={p.id} c={p as Child} />,
          )}
        {buttons.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-0.5">
            {buttons.map(p => (
              <ClassicButton key={p.id} id={p.id} b={p.button} />
            ))}
          </div>
        )}
        <div className="pt-1" onClick={e => e.stopPropagation()}>
          <AddMenu />
        </div>
      </div>
    </div>
  )
}
