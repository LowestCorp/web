"use client"

import { useEffect, useState } from "react"
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react"
import { useT } from "@/components/site/locale"
import { loadSystemMessages, saveSystemMessage, type SystemMessageChange, type SystemMessageResult } from "@/app/dashboard/actions"
import type { Modules, Settings, SystemMessage, SystemMessages } from "./settings-panel"
import { useServerMessage } from "./msg"
import { ChannelSelect, Field, Row, Switch } from "./ext/ui"

export type MessageKind = "welcome" | "goodbye" | "boost"

const VARIABLES: Record<MessageKind, string> = {
  welcome: "{user.mention}, {user.name}, {user.join_position_suffix}, {guild.name}, {guild.count}",
  goodbye: "{user.mention}, {user.name}, {guild.name}, {guild.count}",
  boost: "{user.mention}, {boost.count}, {boost.time_word}, {guild.name}, {guild.boost_count}, {guild.boost_tier}",
}
const input = "w-full rounded-xl border border-white/10 bg-[#0b0911] p-3 text-sm outline-none transition focus:border-brand-400 disabled:opacity-50"
const card = "rounded-2xl border border-white/[.06] bg-[#111014] p-5 sm:p-7"
const primary = "flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-medium text-black transition hover:bg-white/85 disabled:opacity-40"
const quiet = "flex items-center gap-1.5 text-sm text-white/60 hover:text-white disabled:opacity-40"

type Draft = Omit<SystemMessage, "channelId" | "channelName"> & { channelId: string | null; replaces?: string }

/** Todos los mensajes de un tipo (welcome, goodbye o boost), con los límites que aplica el bot. */
export function SystemMessagesEditor({ guildId, kind, channels, initial, onModule }: {
  guildId: string
  kind: MessageKind
  channels: Settings["channels"]
  initial: SystemMessages
  onModule: (value: Modules[MessageKind]) => void
}) {
  const t = useT()
  const serverMessage = useServerMessage()
  const [data, setData] = useState(initial)
  const [draft, setDraft] = useState<Draft | null>(null)
  const [busy, setBusy] = useState(true)
  const [result, setResult] = useState<{ error?: string }>()
  const { items, limit } = data.lists[kind]
  const pingable = kind !== "boost"

  function apply(res: SystemMessageResult) {
    if (!res.data) return
    setData(res.data.messages)
    onModule(res.data.modules[kind])
  }

  // Los ajustes de la página pueden ser viejos (otra sección, el asistente o los comandos del bot).
  useEffect(() => {
    let alive = true
    loadSystemMessages(guildId)
      .then(res => { if (alive) apply(res) })
      .catch(() => {})
      .finally(() => { if (alive) setBusy(false) })
    return () => { alive = false }
    // Solo al abrir.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guildId, kind])

  async function send(change: SystemMessageChange) {
    setBusy(true)
    setResult(undefined)
    try {
      const res = await saveSystemMessage(guildId, kind, change)
      apply(res)
      if (!res.error) setDraft(null)
      setResult({ error: res.error })
    } catch {
      setResult({ error: t("set.interrupted") })
    } finally {
      setBusy(false)
    }
  }

  const name = (m: SystemMessage) => `#${m.channelName ?? channels.find(c => c.id === m.channelId)?.name ?? m.channelId}`
  const open = (next: Draft) => { setDraft(next); setResult(undefined) }
  // Un canal tiene un solo mensaje: los ocupados no se ofrecen. El actual puede ser un hilo que no está en la lista.
  const used = new Set(items.map(m => m.channelId).filter(id => id !== draft?.replaces))
  const current = items.find(m => m.channelId === draft?.replaces)
  const choices = [
    ...(current && !channels.some(c => c.id === current.channelId) ? [{ id: current.channelId, name: name(current).slice(1) }] : []),
    ...channels.filter(c => !used.has(c.id)),
  ]

  return <div className={`${card} space-y-4`}>
    <div className="flex items-center justify-between gap-4">
      <p className="flex items-center gap-2 text-sm text-white/60">{t("sm.count", { count: items.length, limit })}{busy && <Loader2 size={14} className="animate-spin" />}</p>
      <button type="button" className={primary} disabled={busy || !!draft || items.length >= limit}
        onClick={() => open({ channelId: null, message: "", selfDestruct: 0, pingable: false })}><Plus size={16} />{t("sm.add")}</button>
    </div>
    {!items.length && !draft && <p className="text-sm text-white/45">{t("sm.empty")}</p>}
    {items.map(m => <div key={m.channelId} className="rounded-xl border border-white/10 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium">{name(m)}</p>
          <p className="mt-0.5 text-xs text-white/50">{m.selfDestruct ? t("sm.after", { seconds: m.selfDestruct }) : t("sm.never")}{m.pingable ? ` · ${t("sm.pingable")}` : ""}</p>
        </div>
        <div className="flex gap-4">
          <button type="button" className={quiet} disabled={busy || !!draft} onClick={() => open({ ...m, replaces: m.channelId })}><Pencil size={14} />{t("sm.edit")}</button>
          <button type="button" className={`${quiet} hover:!text-rose-300`} disabled={busy || !!draft}
            onClick={() => { if (window.confirm(t("sm.confirm", { channel: name(m) }))) void send({ remove: m.channelId }) }}><Trash2 size={14} />{t("sm.remove")}</button>
        </div>
      </div>
      <pre className="mt-3 max-h-24 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-black/30 p-3 text-xs text-white/70">{m.message}</pre>
    </div>)}

    {draft && <form className="space-y-5 border-t border-white/[.06] pt-5" onSubmit={e => {
      e.preventDefault()
      const { channelId, message, selfDestruct, replaces } = draft
      if (!channelId) return
      void send({ set: { channelId, message, selfDestruct, pingable: pingable && draft.pingable, ...(replaces ? { replaces } : {}) } })
    }}>
      <fieldset disabled={busy} className="space-y-5">
        <Field label={t("set.channel")}>
          <ChannelSelect required channels={choices} value={draft.channelId} onChange={channelId => setDraft({ ...draft, channelId })} />
        </Field>
        <Field label={t("set.message")} hint={t("sm.plain")}>
          <textarea className={`${input} min-h-32`} value={draft.message} required maxLength={6000} onChange={e => setDraft({ ...draft, message: e.target.value })} />
        </Field>
        <p className="text-xs leading-5 text-white/50">{t("set.variables")}: {VARIABLES[kind]}</p>
        <Field label={t("sm.selfDestruct")} hint={t("sm.selfDestructHint")}>
          <input type="number" className={`${input} w-24 text-center`} min={0} max={60} step={1} value={draft.selfDestruct}
            onChange={e => setDraft({ ...draft, selfDestruct: Math.max(0, Math.min(60, Math.trunc(Number(e.target.value)) || 0)) })} />
        </Field>
        {pingable && <Row title={t("sm.pingable")} hint={t(data.mentionEveryone ? "sm.pingableHint" : "sm.pingLocked")}>
          {/* Sin Mention Everyone solo se puede apagar. */}
          <Switch label={t("sm.pingable")} checked={draft.pingable} onChange={on => setDraft({ ...draft, pingable: on && data.mentionEveryone })} />
        </Row>}
      </fieldset>
      <div className="flex justify-end gap-4">
        <button type="button" className={quiet} disabled={busy} onClick={() => { setDraft(null); setResult(undefined) }}>{t("sm.cancel")}</button>
        <button className={primary} disabled={busy || !draft.channelId}>{t("set.save")}</button>
      </div>
    </form>}
    {result && <p role="status" className={`text-right text-sm ${result.error ? "text-rose-300" : "text-emerald-300"}`}>{result.error ? serverMessage(result.error) : t("set.saved")}</p>}
  </div>
}
