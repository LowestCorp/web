"use client"

import { useCallback, useEffect, useState, type ReactNode } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Check, Loader2, Plus, Trash2 } from "lucide-react"
import { loadSection, patchSection, runSectionAction, type Result } from "@/app/dashboard/ext-actions"
import { Picker, type Option as Opt } from "../picker"
import { cn } from "@/lib/utils"
import { useLocale, useMessages, useT } from "@/components/site/locale"
import { extMessages } from "@/lib/i18n/areas/ext"
import { translateError } from "@/lib/i18n/areas/extErrors"

export type Meta = {
  channels: { id: string; name: string }[]
  voice: { id: string; name: string }[]
  all: { id: string; name: string }[]
  roles: { id: string; name: string; color: string; give: boolean }[]
}
export type Base = { meta: Meta }

/** Traduce los errores conocidos al mostrarlos (el estado guarda el texto original en inglés). */
export function useErrorText() {
  const locale = useLocale()
  return useCallback((message: string) => translateError(locale, message), [locale])
}

export const input = "w-full rounded-xl border border-white/10 bg-[#0b0911] p-3 text-sm outline-none transition focus:border-brand-400 disabled:opacity-50"
export const card = "rounded-2xl border border-white/[.06] bg-[#111014] p-5 sm:p-7"
export const btn = "inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-1.5 text-sm text-white/80 transition hover:bg-white/5 disabled:opacity-40"
export const btnPrimary = "inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-medium text-black transition hover:bg-white/85 active:scale-[.98] disabled:opacity-40"

async function saveProfile<T>(guildId: string, changes: unknown): Promise<Result<T>> {
  const send = async (body: unknown, chunk = false): Promise<Result<T>> => {
    const res = await fetch(`/dashboard/profile-upload?guild=${guildId}${chunk ? "&chunk" : ""}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    })
    return res.json()
  }
  const patch = { ...changes as Record<string, unknown> }
  // Stay below serverless request limits even with two full-size GIFs.
  for (const key of ["avatar", "banner"]) {
    const value = patch[key]
    if (typeof value !== "string" || value.length < 1400000) continue
    const id = crypto.randomUUID()
    let count = 0
    for (let i = 0; i < value.length; i += 3000000) {
      const result = await send({ slot: patch.slot, id, key, part: count++, chunk: value.slice(i, i + 3000000) }, true)
      if (!result.ok) return result
    }
    patch[key] = { upload: id, count }
  }
  return send(patch)
}

const seen = new Map<string, unknown>()

/** Carga una seccion del bot y expone guardar / ejecutar accion. Cada respuesta del bot trae el estado completo. */
export function useSection<T extends Base>(guildId: string, section: string) {
  // Revisiting a section paints what was last seen at once, then refreshes it from the bot.
  const key = `${guildId}:${section}`
  const reuseSeen = section !== "setup" && section !== "security"
  const [data, update] = useState<T | null>(() => reuseSeen ? (seen.get(key) as T | undefined) ?? null : null)
  const [error, setError] = useState<string | null>(null)
  const setData = useCallback((value: T) => {
    if (reuseSeen) seen.set(key, value)
    update(value)
  }, [key, reuseSeen])
  const reload = useCallback(async () => {
    const res = await loadSection<T>(guildId, section)
    if (res.ok) { setData(res.data); setError(null) } else setError(res.error)
  }, [guildId, section, setData])
  useEffect(() => {
    let live = true
    loadSection<T>(guildId, section).then(res => {
      if (!live) return
      if (res.ok) setData(res.data); else setError(res.error)
    }).catch(() => live && setError("Connection interrupted. Please try again."))
    return () => { live = false }
  }, [guildId, section, setData])
  /** Devuelve null si todo fue bien, o el mensaje de error. */
  const save = useCallback(async (changes: unknown) => {
    try {
      const res: Result<T> = section === "profile"
        ? await saveProfile<T>(guildId, changes)
        : await patchSection<T>(guildId, section, changes)
      if (res.ok) { setData(res.data); return null }
      return res.error
    } catch { return "Connection interrupted. Please try again." }
  }, [guildId, section, setData])
  const act = useCallback(async (action: string, body: unknown = {}) => {
    try {
      const res = await runSectionAction<T & { result?: unknown }>(guildId, section, action, body)
      if (res.ok) { setData(res.data); return null }
      return res.error
    } catch { return "Connection interrupted. Please try again." }
  }, [guildId, section, setData])
  return { data, error, reload, save, act }
}

/** Borrador local con guardado: se reinicia cuando cambia lo guardado en el bot. */
export function useDraft<T>(source: T, onSave: (value: T) => Promise<string | null>) {
  const sig = JSON.stringify(source)
  const [prev, setPrev] = useState(sig)
  const [draft, setDraft] = useState(source)
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<string | null>()
  if (prev !== sig) { setPrev(sig); setDraft(source) }
  const dirty = JSON.stringify(draft) !== sig
  async function save() {
    setBusy(true); setResult(undefined)
    try { setResult(await onSave(draft)) } finally { setBusy(false) }
  }
  return {
    draft, dirty, busy, result, save,
    set: (value: T | ((d: T) => T)) => { setDraft(value); setResult(undefined) },
    reset: () => { setDraft(source); setResult(undefined) },
  }
}
export type Draft<T> = ReturnType<typeof useDraft<T>>

export function Page({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }} className="space-y-6">
    <div><h1 className="text-2xl font-semibold tracking-tight">{title}</h1><p className="mt-1 text-sm text-white/45">{hint}</p></div>
    {children}
  </motion.div>
}

export function Loading({ error, retry }: { error: string | null; retry: () => void }) {
  const t = useMessages(extMessages)
  const shared = useT()
  const errorText = useErrorText()
  return <div className={card}>
    {error ? <><p className="text-sm text-rose-300">{errorText(error)}</p><button className={`${btn} mt-4`} onClick={retry}>{shared("common.retry")}</button></>
      : <p className="flex items-center gap-2 text-sm text-white/50"><Loader2 size={15} className="animate-spin" />{t("loading")}</p>}
  </div>
}

export function Card({ title, hint, children }: { title?: string; hint?: string; children: ReactNode }) {
  return <section className={cn(card, "space-y-5")}>
    {title && <div><h2 className="font-display text-lg font-semibold">{title}</h2>{hint && <p className="mt-1 text-sm text-white/55">{hint}</p>}</div>}
    {children}
  </section>
}

/** Tarjeta con barra de guardado, para un borrador. */
export function Form<T>({ title, hint, state, children }: { title?: string; hint?: string; state: Draft<T>; children: ReactNode }) {
  const shared = useT()
  const errorText = useErrorText()
  return <form className={card} onSubmit={e => { e.preventDefault(); void state.save() }}>
    {title && <div className="mb-5"><h2 className="font-display text-lg font-semibold">{title}</h2>{hint && <p className="mt-1 text-sm text-white/55">{hint}</p>}</div>}
    <fieldset disabled={state.busy} className="space-y-5">{children}</fieldset>
    <div className="mt-6 flex flex-wrap items-center justify-end gap-4 border-t border-white/[.06] pt-5 text-sm">
      <AnimatePresence>
        {state.result !== undefined && <motion.span initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} role="status"
          className={state.result ? "text-rose-300" : "text-emerald-300"}>{state.result ? errorText(state.result) : shared("set.saved")}</motion.span>}
      </AnimatePresence>
      <button type="button" disabled={state.busy || !state.dirty} className="text-white/60 hover:text-white disabled:opacity-40" onClick={state.reset}>{shared("set.reset")}</button>
      <button disabled={state.busy || !state.dirty} className={btnPrimary}>
        {state.busy ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}{shared("set.save")}
      </button>
    </div>
  </form>
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
    className={cn("relative h-6 w-11 shrink-0 rounded-full transition-colors", checked ? "bg-brand-500" : "bg-white/15")}>
    <motion.span layout transition={{ type: "spring", stiffness: 600, damping: 35 }} className={cn("absolute top-1 h-4 w-4 rounded-full bg-white", checked ? "right-1" : "left-1")} />
  </button>
}

export function Row({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return <div className="flex items-center justify-between gap-4 border-b border-white/[.06] py-4 first:pt-0 last:border-0 last:pb-0">
    <div><p className="text-sm font-medium">{title}</p>{hint && <p className="mt-0.5 text-xs text-white/50">{hint}</p>}</div>
    {children}
  </div>
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return <label className="grid min-w-0 items-center gap-3 text-sm sm:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] sm:[&>span:last-child]:text-right"><span className="text-white/85">{label}{hint && <span className="mt-1 block text-xs text-white/50">{hint}</span>}</span><span className="min-w-0">{children}</span></label>
}

export function Pill({ on, children }: { on: boolean; children: ReactNode }) {
  return <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium", on ? "bg-emerald-500/10 text-emerald-300" : "bg-white/[.06] text-white/50")}>
    <span className={cn("h-1.5 w-1.5 rounded-full", on ? "bg-emerald-400" : "bg-white/30")} />{children}
  </span>
}

export function Num({ value, min, max, onChange, disabled, step = 1, wide }: { value: number; min: number; max: number; onChange: (v: number) => void; disabled?: boolean; step?: number; wide?: boolean }) {
  return <input type="number" className={cn(input, "text-center", wide ? "w-32" : "w-24")} min={min} max={max} step={step} value={value} disabled={disabled} required
    onChange={e => onChange(Math.max(min, Math.min(max, Number(e.target.value) || min)))} />
}

export function Text({ value, onChange, max, placeholder, area, disabled, mono }: { value: string; onChange: (v: string) => void; max: number; placeholder?: string; area?: boolean; disabled?: boolean; mono?: boolean }) {
  const cls = cn(input, mono && "font-mono", area && "min-h-28")
  return area
    ? <textarea className={cls} value={value} maxLength={max} placeholder={placeholder} disabled={disabled} onChange={e => onChange(e.target.value)} />
    : <input className={cls} value={value} maxLength={max} placeholder={placeholder} disabled={disabled} onChange={e => onChange(e.target.value)} />
}

export function Select<T extends string>({ value, onChange, options, disabled }: { value: T; onChange: (v: T) => void; options: { id: T; label: string }[]; disabled?: boolean }) {
  return <select className={input} value={value} disabled={disabled} onChange={e => onChange(e.target.value as T)}>
    {options.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}
  </select>
}

export function ChannelSelect({ value, onChange, channels, optional, disabled, required, prefix = "# " }: {
  value: string | null; onChange: (v: string | null) => void; channels: { id: string; name: string }[]; optional?: string; disabled?: boolean; required?: boolean; prefix?: string
}) {
  const t = useMessages(extMessages)
  return <Picker single max={1} required={required} disabled={disabled} placeholder={optional ?? t("chooseChannel")}
    options={channels.map(c => ({ id: c.id, name: (prefix || "# ") + c.name }))} value={value ? [value] : []} onChange={ids => onChange(ids[0] ?? null)} />
}

export function RoleSelect({ value, onChange, roles, optional, assignable, disabled }: {
  value: string | null; onChange: (v: string | null) => void; roles: Meta["roles"]; optional?: string; assignable?: boolean; disabled?: boolean
}) {
  const t = useMessages(extMessages)
  return <Picker single max={1} disabled={disabled} placeholder={optional ?? t("chooseRole")}
    options={roles.map(r => ({ ...r, disabled: assignable && !r.give }))} value={value ? [value] : []} onChange={ids => onChange(ids[0] ?? null)} />
}

export function MultiPick(props: { options: Opt[]; value: string[]; onChange: (v: string[]) => void; max: number; empty: string; channels?: boolean }) {
  const t = useMessages(extMessages)
  return <Picker {...props} placeholder={t(props.channels ? "chooseChannels" : "chooseRoles")} />
}
export const rolePick = (meta: Meta, assignable = false): Opt[] => meta.roles.map(r => ({ id: r.id, name: r.name, color: r.color, disabled: assignable && !r.give }))
export const chanPick = (list: { id: string; name: string }[]): Opt[] => list.map(c => ({ id: c.id, name: `# ${c.name}` }))

export function IdList(props: { value: string[]; onChange: (v: string[]) => void; max: number; options?: Opt[] }) {
  const t = useMessages(extMessages)
  return <Picker {...props} users single={props.max === 1} options={props.options ?? []} placeholder={t(props.max === 1 ? "chooseUser" : "chooseUsers")} />
}

/** Una linea de texto por elemento. */
export function LineList({ value, onChange, max, itemMax, placeholder }: { value: string[]; onChange: (v: string[]) => void; max: number; itemMax: number; placeholder?: string }) {
  const t = useMessages(extMessages)
  const [raw, setRaw] = useState(value.join("\n"))
  const sig = value.join("\n")
  const [prev, setPrev] = useState(sig)
  if (prev !== sig) { setPrev(sig); setRaw(sig) }
  return <textarea className={cn(input, "min-h-24")} value={raw} placeholder={placeholder ?? t("onePerLine")}
    onChange={e => {
      setRaw(e.target.value)
      const items = [...new Set(e.target.value.split("\n").map(s => s.trim().slice(0, itemMax)).filter(Boolean))].slice(0, max)
      setPrev(items.join("\n"))
      onChange(items)
    }} />
}

export function Notice({ children, tone = "info" }: { children: ReactNode; tone?: "info" | "warn" }) {
  return <p className={cn("rounded-xl px-4 py-3 text-sm", tone === "warn" ? "bg-amber-500/10 text-amber-200" : "bg-white/[.04] text-white/60")}>{children}</p>
}

/** Boton que ejecuta una accion del bot y muestra el error. */
export function ActionButton({ run, children, danger, confirm, icon }: {
  run: () => Promise<string | null>; children: ReactNode; danger?: boolean; confirm?: string; icon?: "add" | "delete"
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const errorText = useErrorText()
  return <span className="inline-flex flex-col items-start gap-1">
    <button type="button" disabled={busy} className={cn(btn, danger && "border-rose-400/30 text-rose-300 hover:bg-rose-500/10")}
      onClick={async () => {
        if (confirm && !window.confirm(confirm)) return
        setBusy(true); setError(null)
        try { setError(await run()) } finally { setBusy(false) }
      }}>
      {busy ? <Loader2 size={14} className="animate-spin" /> : icon === "add" ? <Plus size={14} /> : icon === "delete" ? <Trash2 size={14} /> : null}{children}
    </button>
    {error && <span className="text-xs text-rose-300" role="alert">{errorText(error)}</span>}
  </span>
}

export const nameOf = (list: { id: string; name: string }[], id: string | null) => (id ? list.find(x => x.id === id)?.name ?? id : "—")
export const dateLocale = (locale: string) => (locale === "es" ? "es" : "en-US")
export const ago = (iso: string | number | null, locale: string) => (iso ? new Date(iso).toLocaleString(dateLocale(locale)) : "—")
export const ids = (x: string) => x.replace(/\D/g, "")
