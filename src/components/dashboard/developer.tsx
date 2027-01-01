"use client"

import { urls } from "@/lib/site/env"
import { useCallback, useEffect, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Check, Copy, KeyRound, Loader2, Plus, Send, Trash2, Webhook } from "lucide-react"
import {
  addWebhook, createKey, loadDeveloper, removeWebhook, revokeKey, testWebhook,
  type DevState,
} from "@/app/dashboard/developer-actions"
import { cn } from "@/lib/utils"
import { useLocale, useMessages } from "@/components/site/locale"
import { dashMessages } from "@/lib/i18n/areas/dashboard-core"
import { useServerMessage } from "./msg"
import type { Guild } from "./account"

const card = "rounded-2xl border border-white/[.06] bg-[#111014] p-5 sm:p-6"
const field = "w-full rounded-xl border border-white/10 bg-[#0b0911] p-3 text-sm outline-none transition focus:border-brand-400 disabled:opacity-50"
const BASE = `${urls.site}/api/v1`

function useAgo() {
  const t = useMessages(dashMessages)
  const locale = useLocale()
  return (iso: string | null) => {
    if (!iso) return t("dev.never")
    const s = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 1000))
    if (s < 60) return t("dev.justNow")
    if (s < 3600) return t("dev.minAgo", { n: Math.floor(s / 60) })
    if (s < 86400) return t("dev.hAgo", { n: Math.floor(s / 3600) })
    return new Date(iso).toLocaleDateString(locale === "es" ? "es-419" : "en-US", { month: "short", day: "numeric", year: "numeric" })
  }
}

function CopyButton({ value }: { value: string }) {
  const [done, setDone] = useState(false)
  const t = useMessages(dashMessages)
  return (
    <button type="button" onClick={() => { void navigator.clipboard.writeText(value); setDone(true); setTimeout(() => setDone(false), 1500) }}
      className="flex shrink-0 items-center gap-1.5 rounded-lg bg-white/[.07] px-3 py-1.5 text-xs transition hover:bg-white/[.12]">
      {done ? <Check size={13} className="text-emerald-300" /> : <Copy size={13} />}{done ? t("dev.copied") : t("dev.copy")}
    </button>
  )
}

function Secret({ title, value, onClose }: { title: string; value: string; onClose: () => void }) {
  const t = useMessages(dashMessages)
  return (
    <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
      className="rounded-xl border border-amber-300/20 bg-amber-300/[.06] p-4">
      <p className="text-sm font-medium text-amber-100">{title}</p>
      <p className="mt-1 text-xs text-amber-100/70">{t("dev.copyNow")}</p>
      <div className="mt-3 flex items-center gap-2">
        <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap rounded-lg bg-black/40 px-3 py-2 font-mono text-xs">{value}</code>
        <CopyButton value={value} />
      </div>
      <button onClick={onClose} className="mt-3 text-xs text-white/60 underline-offset-2 hover:text-white hover:underline">{t("dev.saved")}</button>
    </motion.div>
  )
}

function Meter({ label, value, max }: { label: string; value: number; max: number }) {
  const locale = useLocale() === "es" ? "es-419" : "en-US"
  return (
    <div className={card}>
      <p className="text-xs text-white/55">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums">{value.toLocaleString(locale)}<span className="text-sm font-normal text-white/40"> / {max.toLocaleString(locale)}</span></p>
      <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/[.08]">
        <motion.div className="h-full rounded-full bg-brand-300" initial={{ width: 0 }} animate={{ width: `${Math.min(100, (value / max) * 100)}%` }} transition={{ duration: 0.6 }} />
      </div>
    </div>
  )
}

export function Developer({ guild }: { guild: Guild }) {
  const t = useMessages(dashMessages)
  const serverMessage = useServerMessage()
  const ago = useAgo()
  const [state, setState] = useState<DevState | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [secret, setSecret] = useState<{ title: "dev.newKey" | "dev.newSecret"; value: string } | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const [name, setName] = useState("")
  const [scopes, setScopes] = useState<string[]>([])
  const [url, setUrl] = useState("")
  const [events, setEvents] = useState<string[]>([])

  const refresh = useCallback(async () => {
    const r = await loadDeveloper(guild.id)
    if (r.ok) { setState(r.data); setError(null) } else setError(r.error)
  }, [guild.id])
  useEffect(() => { void refresh() }, [refresh])

  const toggle = (list: string[], set: (v: string[]) => void, id: string) => set(list.includes(id) ? list.filter(x => x !== id) : [...list, id])

  async function run<T>(id: string, task: () => Promise<{ ok: true; data: T } | { ok: false; error: string }>, done: (data: T) => void) {
    setBusy(id); setNotice(null)
    const r = await task()
    setBusy(null)
    if (!r.ok) return setNotice(r.error)
    done(r.data)
    await refresh()
  }

  if (error && !state) return <p role="alert" className="rounded-xl bg-rose-400/10 p-4 text-sm text-rose-200">{serverMessage(error)}</p>
  if (!state) return <div className="grid gap-4"><div className="h-28 animate-pulse rounded-2xl bg-white/[.04]" /><div className="h-64 animate-pulse rounded-2xl bg-white/[.04]" /></div>

  const { limits } = state
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{t("dev.title")}</h1>
        <p className="mt-1 text-sm text-white/45">{t("dev.lead")}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Meter label={t("dev.keys")} value={state.keys.length} max={limits.keys} />
        <Meter label={t("dev.endpointsMeter")} value={state.webhooks.length} max={limits.webhooks} />
        <Meter label={t("dev.deliveries")} value={state.usage.deliveriesToday} max={limits.deliveriesPerDay} />
      </div>

      <AnimatePresence>{notice && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="alert" className="rounded-xl bg-rose-400/10 p-3 text-sm text-rose-200">{serverMessage(notice)}</motion.p>}</AnimatePresence>
      <AnimatePresence>{secret && <Secret title={t(secret.title)} value={secret.value} onClose={() => setSecret(null)} />}</AnimatePresence>

      <section className={card}>
        <h2 className="flex items-center gap-2 text-base font-semibold"><KeyRound size={16} className="text-brand-200" />{t("dev.keys")}</h2>
        <p className="mt-1 text-xs text-white/45">{t("dev.keysHint", { n: limits.requestsPerMinute })}</p>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead><tr className="text-left text-xs text-white/45"><th className="pb-2 font-normal">{t("dev.name")}</th><th className="pb-2 font-normal">{t("dev.key")}</th><th className="pb-2 font-normal">{t("dev.scopes")}</th><th className="pb-2 font-normal">{t("dev.lastUsed")}</th><th /></tr></thead>
            <tbody>
              {!state.keys.length && <tr><td colSpan={5} className="py-8 text-center text-xs text-white/40">{t("dev.noKeys")}</td></tr>}
              {state.keys.map(k => (
                <tr key={k.id} className="border-t border-white/[.05]">
                  <td className="py-3 pr-3 font-medium">{k.name}</td>
                  <td className="py-3 pr-3 font-mono text-xs text-white/55">{k.prefix}…</td>
                  <td className="py-3 pr-3"><div className="flex flex-wrap gap-1">{k.scopes.map(s => <span key={s} className="rounded-md bg-brand-500/20 px-2 py-0.5 text-[11px] text-brand-100">{s}</span>)}</div></td>
                  <td className="py-3 pr-3 text-xs text-white/50">{ago(k.lastUsedAt)}</td>
                  <td className="py-3 text-right">
                    <button aria-label={t("dev.revoke", { name: k.name })} disabled={busy === k.id} onClick={() => run(k.id, () => revokeKey(guild.id, k.id), () => undefined)}
                      className="rounded-lg p-2 text-white/45 transition hover:bg-rose-400/10 hover:text-rose-300 disabled:opacity-40">
                      {busy === k.id ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <form className="mt-5 space-y-3 border-t border-white/[.06] pt-5"
          onSubmit={e => { e.preventDefault(); void run("key", () => createKey(guild.id, name, scopes), d => { setSecret({ title: "dev.newKey", value: d.key }); setName(""); setScopes([]) }) }}>
          <input className={field} placeholder={t("dev.keyPlaceholder")} maxLength={40} value={name} onChange={e => setName(e.target.value)} aria-label={t("dev.keyName")} />
          <div className="flex flex-wrap gap-2">
            {state.scopes.map(s => (
              <button type="button" key={s.id} title={s.description} aria-pressed={scopes.includes(s.id)} onClick={() => toggle(scopes, setScopes, s.id)}
                className={cn("rounded-lg border px-3 py-1.5 text-xs transition", scopes.includes(s.id) ? "border-brand-400 bg-brand-500/20 text-brand-100" : "border-white/10 text-white/60 hover:text-white")}>{s.id}</button>
            ))}
          </div>
          <button disabled={busy === "key" || !name.trim() || !scopes.length || state.keys.length >= limits.keys}
            className="flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-medium text-black transition hover:bg-white/85 disabled:opacity-40">
            {busy === "key" ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />}{t("dev.createKey")}
          </button>
        </form>
      </section>

      <section className={card}>
        <h2 className="flex items-center gap-2 text-base font-semibold"><Webhook size={16} className="text-brand-200" />Webhooks</h2>
        <p className="mt-1 text-xs text-white/45">{t("dev.webhooksBefore")} <code className="font-mono">X-Lowest-Signature</code> {t("dev.webhooksAfter")}</p>

        <ul className="mt-4 space-y-2">
          {!state.webhooks.length && <li className="py-6 text-center text-xs text-white/40">{t("dev.noWebhooks")}</li>}
          {state.webhooks.map(h => (
            <li key={h.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-white/[.06] bg-[#0b0911] p-3">
              <div className="min-w-0 flex-1">
                <p className="truncate font-mono text-xs">{h.url}</p>
                <p className="mt-1 text-[11px] text-white/45">{h.events.join(", ")} · {t("dev.lastDelivery", { when: ago(h.lastDeliveryAt) })}{h.lastStatus ? ` (${h.lastStatus})` : ""}</p>
              </div>
              <button onClick={() => run(`t${h.id}`, () => testWebhook(guild.id, h.id), d => setNotice(d.ok ? null : t("dev.testFailed", { status: d.status })))} disabled={busy === `t${h.id}`}
                className="flex items-center gap-1.5 rounded-lg bg-white/[.07] px-3 py-1.5 text-xs transition hover:bg-white/[.12] disabled:opacity-50">
                {busy === `t${h.id}` ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}{t("dev.sendTest")}
              </button>
              <button aria-label={t("dev.deleteWebhook")} onClick={() => run(h.id, () => removeWebhook(guild.id, h.id), () => undefined)} disabled={busy === h.id}
                className="rounded-lg p-2 text-white/45 transition hover:bg-rose-400/10 hover:text-rose-300 disabled:opacity-40">
                {busy === h.id ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
              </button>
            </li>
          ))}
        </ul>

        <form className="mt-5 space-y-3 border-t border-white/[.06] pt-5"
          onSubmit={e => { e.preventDefault(); void run("hook", () => addWebhook(guild.id, url, events), d => { setSecret({ title: "dev.newSecret", value: d.secret }); setUrl(""); setEvents([]) }) }}>
          <input className={field} type="url" placeholder="https://example.com/webhooks/lowest" maxLength={300} value={url} onChange={e => setUrl(e.target.value)} aria-label={t("dev.webhookUrl")} />
          <div className="flex flex-wrap gap-2">
            {state.events.map(ev => (
              <button type="button" key={ev.id} title={ev.description} aria-pressed={events.includes(ev.id)} onClick={() => toggle(events, setEvents, ev.id)}
                className={cn("rounded-lg border px-3 py-1.5 text-xs transition", events.includes(ev.id) ? "border-brand-400 bg-brand-500/20 text-brand-100" : "border-white/10 text-white/60 hover:text-white")}>{ev.id}</button>
            ))}
          </div>
          <button disabled={busy === "hook" || !url.trim() || !events.length || state.webhooks.length >= limits.webhooks}
            className="flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-medium text-black transition hover:bg-white/85 disabled:opacity-40">
            {busy === "hook" ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />}{t("dev.addWebhook")}
          </button>
        </form>
      </section>

      <section className={card}>
        <h2 className="text-base font-semibold">{t("dev.quickStart")}</h2>
        <p className="mt-1 text-xs text-white/45">{t("dev.bearer")}</p>
        <div className="mt-3 flex items-start gap-2">
          <pre className="min-w-0 flex-1 overflow-x-auto rounded-xl bg-black/40 p-4 font-mono text-xs leading-6 text-white/80">{`curl ${BASE}/guild \\\n  -H "Authorization: Bearer lw_your_key"`}</pre>
          <CopyButton value={`curl ${BASE}/guild -H "Authorization: Bearer lw_your_key"`} />
        </div>
        <p className="mt-3 text-xs text-white/45">{t("dev.endpoints")} <code className="font-mono">GET /guild</code>, <code className="font-mono">GET /tickets</code> {t("dev.and")} <code className="font-mono">GET /giveaways</code>{t("dev.depending")}</p>
      </section>
    </div>
  )
}
