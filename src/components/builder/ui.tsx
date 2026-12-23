"use client"

import { ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Link2, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Markdown } from "./markdown"
import { useMessages } from "@/components/site/locale"
import { builderMessages } from "@/lib/i18n/areas/builder"

/* ───────────── dónde se inserta una variable ───────────── */

let target: ((v: string) => void) | null = null
export const insertVariable = (v: string) => {
  if (target) {
    target(v)
    return true
  }
  return false
}
export const clearInsertTarget = () => (target = null)

/* ───────────── textos ───────────── */

export function AutoText({
  value,
  onChange,
  placeholder,
  className,
  single = false,
  autoFocus = false,
  onBlur,
  maxLength,
  onFocused,
}: {
  value: string
  onChange: (v: string) => void
  placeholder?: string
  className?: string
  single?: boolean
  autoFocus?: boolean
  onBlur?: () => void
  maxLength?: number
  onFocused?: () => void
}) {
  const ref = useRef<HTMLTextAreaElement>(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.height = "0px"
    el.style.height = `${el.scrollHeight}px`
  }, [value])

  useEffect(() => {
    if (autoFocus && ref.current) {
      ref.current.focus()
      const n = ref.current.value.length
      ref.current.setSelectionRange(n, n)
    }
  }, [autoFocus])

  return (
    <textarea
      ref={ref}
      rows={1}
      value={value}
      maxLength={maxLength}
      placeholder={placeholder}
      spellCheck={false}
      onBlur={onBlur}
      onKeyDown={e => single && e.key === "Enter" && e.preventDefault()}
      onChange={e => onChange(single ? e.target.value.replace(/\n/g, "") : e.target.value)}
      onFocus={() => {
        onFocused?.()
        target = v => {
          const el = ref.current!
          const s = el.selectionStart ?? value.length
          const end = el.selectionEnd ?? value.length
          onChange(el.value.slice(0, s) + v + el.value.slice(end))
          requestAnimationFrame(() => {
            el.focus()
            el.setSelectionRange(s + v.length, s + v.length)
          })
        }
      }}
      className={cn("block w-full resize-none overflow-hidden bg-transparent outline-none placeholder:text-[#6d6f78]", className)}
    />
  )
}

/** Texto formateado (markdown) que pasa a editarse al hacer clic. */
export function RichText({ value, onChange, placeholder, className, autoFocus = false }: { value: string; onChange: (v: string) => void; placeholder?: string; className?: string; autoFocus?: boolean }) {
  const [editing, setEditing] = useState(false)
  if (editing || !value.trim()) {
    return <AutoText value={value} onChange={onChange} placeholder={placeholder} autoFocus={editing || autoFocus} onFocused={() => setEditing(true)} onBlur={() => setEditing(false)} className={className} />
  }
  return (
    <div onClick={() => setEditing(true)} className={cn("cursor-text", className)}>
      <Markdown text={value} />
    </div>
  )
}

export function Input({
  value,
  onChange,
  placeholder,
  className,
  autoFocus,
  icon,
  onEnter,
}: {
  value?: string
  onChange: (v: string) => void
  placeholder: string
  className?: string
  autoFocus?: boolean
  icon?: ReactNode
  onEnter?: () => void
}) {
  return (
    <label className={cn("flex items-center gap-2 rounded-[10px] border border-white/[0.08] bg-black/30 px-2.5 focus-within:border-brand-400/60", className)}>
      {icon && <span className="text-white/35">{icon}</span>}
      <input
        autoFocus={autoFocus}
        value={value ?? ""}
        placeholder={placeholder}
        onChange={e => onChange(e.target.value)}
        onKeyDown={e => e.key === "Enter" && onEnter?.()}
        onFocus={e => {
          const el = e.currentTarget
          target = v => {
            const s = el.selectionStart ?? el.value.length
            onChange(el.value.slice(0, s) + v + el.value.slice(el.selectionEnd ?? s))
          }
        }}
        className="h-8 min-w-0 flex-1 bg-transparent text-[13px] text-white/90 outline-none placeholder:text-white/30"
      />
    </label>
  )
}

/* ───────────── popover / modal ───────────── */

export function Popover({ open, onClose, children, className }: { open: boolean; onClose: () => void; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const down = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && onClose()
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    const t = setTimeout(() => document.addEventListener("mousedown", down))
    document.addEventListener("keydown", key)
    return () => {
      clearTimeout(t)
      document.removeEventListener("mousedown", down)
      document.removeEventListener("keydown", key)
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: -4, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -4, scale: 0.98 }}
          transition={{ duration: 0.12 }}
          onMouseDown={e => e.stopPropagation()}
          onClick={e => e.stopPropagation()}
          className={cn("absolute z-50 rounded-xl border border-white/[0.08] bg-[#151517] p-1.5 shadow-2xl shadow-black/60", className)}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function Modal({ open, onClose, title, icon, children, className }: { open: boolean; onClose: () => void; title: string; icon?: ReactNode; children: ReactNode; className?: string }) {
  const tr = useMessages(builderMessages)
  useEffect(() => {
    if (!open) return
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    document.addEventListener("keydown", key)
    return () => document.removeEventListener("keydown", key)
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] grid place-items-center bg-black/70 p-4 backdrop-blur-[2px]" onMouseDown={onClose}>
          <motion.div
            role="dialog"
            aria-label={title}
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.16 }}
            onMouseDown={e => e.stopPropagation()}
            className={cn("w-full max-w-md rounded-2xl border border-white/[0.08] bg-[#141416] p-4 shadow-2xl", className)}
          >
            <div className="mb-3 flex items-center gap-2.5">
              {icon && <span className="grid h-8 w-8 place-items-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-brand-200">{icon}</span>}
              <h3 className="flex-1 font-display text-[15px] font-semibold">{title}</h3>
              <button aria-label={tr("modal.close")} onClick={onClose} className="rounded-md p-1 text-white/40 hover:bg-white/[0.06] hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ───────────── barra flotante de una parte ───────────── */

export function Toolbar({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.12 }}
      onMouseDown={e => e.stopPropagation()}
      onClick={e => e.stopPropagation()}
      className={cn("absolute left-0 top-full z-40 mt-1.5 flex w-max max-w-[calc(100vw-110px)] flex-wrap items-center gap-0.5 rounded-xl border border-white/[0.08] bg-[#151517] p-1 shadow-xl shadow-black/50", className)}
    >
      {children}
    </motion.div>
  )
}

export function Tool({
  label,
  onClick,
  children,
  active,
  danger,
  disabled,
  className,
  draggable,
  onDragStart,
  onDragEnd,
}: {
  label: string
  onClick?: () => void
  children: ReactNode
  active?: boolean
  danger?: boolean
  disabled?: boolean
  className?: string
  draggable?: boolean
  onDragStart?: (e: React.DragEvent) => void
  onDragEnd?: () => void
}) {
  return (
    <span className="group/tool relative">
      <button
        type="button"
        aria-label={label}
        disabled={disabled}
        onClick={onClick}
        draggable={draggable}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
        className={cn(
          "grid h-7 min-w-7 place-items-center rounded-lg px-1 text-white/60 transition hover:bg-white/[0.07] hover:text-white disabled:pointer-events-none disabled:opacity-25",
          active && "bg-white/[0.08] text-white",
          danger && "hover:bg-red-500/15 hover:text-red-300",
          draggable && "cursor-grab active:cursor-grabbing",
          className,
        )}
      >
        {children}
      </button>
      <span className="pointer-events-none absolute -top-8 left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-md border border-white/[0.08] bg-[#0d0d0f] px-2 py-1 text-[11px] text-white/80 opacity-0 transition group-hover/tool:opacity-100">
        {label}
      </span>
    </span>
  )
}

export const ToolSep = () => <span className="mx-0.5 h-4 w-px bg-white/[0.08]" />

/* ───────────── selector de imagen ───────────── */

export const IMAGE_PRESETS = [
  { label: "image.userDisplay", value: "{user.display_avatar}", color: "bg-emerald-500" },
  { label: "image.userGuild", value: "{user.guild_avatar}", color: "bg-emerald-500" },
  { label: "image.userAvatar", value: "{user.avatar}", color: "bg-emerald-500" },
  { label: "image.guildIcon", value: "{guild.icon}", color: "bg-rose-500" },
  { label: "image.guildBanner", value: "{guild.banner}", color: "bg-pink-500" },
  { label: "image.guildSplash", value: "{guild.splash}", color: "bg-pink-500" },
] as const

export function ImagePicker({ value, onChange, onClose, open, className, onRemove }: { value?: string; onChange: (v: string) => void; onClose: () => void; open: boolean; className?: string; onRemove?: () => void }) {
  const tr = useMessages(builderMessages)
  const [draft, setDraft] = useState(value ?? "")
  useEffect(() => setDraft(value ?? ""), [value, open])
  const commit = (v: string) => {
    onChange(v)
    onClose()
  }
  return (
    <Popover open={open} onClose={onClose} className={cn("w-[300px]", className)}>
      <Input autoFocus value={draft} onChange={setDraft} onEnter={() => commit(draft.trim())} placeholder={tr("image.paste")} icon={<Link2 className="h-3.5 w-3.5" />} />
      <p className="px-2 pb-1 pt-2.5 text-[11px] text-white/35">{tr("image.from")}</p>
      {IMAGE_PRESETS.map(p => (
        <button
          key={p.value}
          onClick={() => commit(p.value)}
          className={cn("flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[12.5px] hover:bg-white/[0.05]", value === p.value && "bg-white/[0.05]")}
        >
          <span className={cn("h-3.5 w-3.5 rounded-full", p.color)} />
          <span className="flex-1 text-white/85">{tr(p.label)}</span>
          <span className="font-mono text-[10.5px] text-white/35">{p.value}</span>
        </button>
      ))}
      {onRemove && value && (
        <button onClick={() => (onRemove(), onClose())} className="mt-1 w-full rounded-lg px-2 py-1.5 text-left text-[12.5px] text-red-300/80 hover:bg-red-500/10">
          {tr("gallery.remove")}
        </button>
      )}
    </Popover>
  )
}

/** Paleta de colores rápida + selector nativo. */
export const COLORS = ["#7c5cbf", "#5865f2", "#57f287", "#fee75c", "#eb459e", "#ed4245", "#f47fff", "#2b2d31"]
export function ColorPicker({ value, onChange, onClose, open, className, allowNone = true }: { value?: string; onChange: (v?: string) => void; onClose: () => void; open: boolean; className?: string; allowNone?: boolean }) {
  const tr = useMessages(builderMessages)
  return (
    <Popover open={open} onClose={onClose} className={cn("w-[212px] p-2.5", className)}>
      <div className="grid grid-cols-8 gap-1.5">
        {COLORS.map(c => (
          <button key={c} aria-label={c} onClick={() => onChange(c)} className={cn("h-5 w-5 rounded-full ring-offset-2 ring-offset-[#151517]", value === c && "ring-2 ring-white/70")} style={{ background: c }} />
        ))}
      </div>
      <div className="mt-2.5 flex items-center gap-2">
        <label className="relative h-7 w-7 shrink-0 overflow-hidden rounded-lg border border-white/10" style={{ background: value || "transparent" }}>
          <input type="color" value={value || "#7c5cbf"} onChange={e => onChange(e.target.value)} className="absolute inset-0 cursor-pointer opacity-0" />
        </label>
        <Input value={value} onChange={v => onChange(v || undefined)} placeholder="#hex" className="flex-1" />
      </div>
      {allowNone && (
        <button onClick={() => (onChange(undefined), onClose())} className="mt-2 w-full rounded-lg px-2 py-1 text-left text-[12px] text-white/50 hover:bg-white/[0.05]">
          {tr("color.none")}
        </button>
      )}
    </Popover>
  )
}

export const Kbd = ({ children }: { children: ReactNode }) => <kbd className="rounded border border-white/10 bg-white/[0.03] px-1 font-mono text-[10px] text-white/40">{children}</kbd>
