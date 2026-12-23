"use client"

import { useState } from "react"
import {
  ActionButton, Card, ChannelSelect, Field, Form, IdList, Loading, MultiPick, Notice, Num, Page, RoleSelect, Select, Text, ago, btnPrimary,
  nameOf, rolePick, useDraft, useSection, useErrorText, type Base,
} from "./ui"
import { useLocale, useMessages } from "@/components/site/locale"
import { extMessages, type ExtKey } from "@/lib/i18n/areas/ext"

type Data = Base & {
  settings: {
    security: { quarantineRoleId: string | null; logChannelId: string | null; minAccountDays: number }
    tickets: { staffRoles: string[]; blacklistUsers: string[]; blacklistRoles: string[] }
  }
  canManageTrust: boolean
  trusted: string[]
  quarantine: { userId: string; reason: string | null; by: string | null; at: string; roles: number }[]
  logs: { type: string; userId: string | null; actorId: string | null; detail: string; at: string }[]
  topics: { panelId: string; name: string; options: { optionId: string; label: string; description: string | null; emoji: string | null }[] }[]
  priorityLevels: string[]
  priorities: { channelId: string; priority: string; setBy: string | null; updatedAt: string }[]
  transcripts: { caseId: number; openerId: string | null; closedAt: string | null; url: string | null; rating: number | null }[]
}
type SaveFn = (c: unknown) => Promise<string | null>
type ActFn = (a: string, b?: unknown) => Promise<string | null>

export function Security({ guildId }: { guildId: string }) {
  const { data, error, reload, save, act } = useSection<Data>(guildId, "security")
  const t = useMessages(extMessages)
  const locale = useLocale()
  if (!data) return <Loading error={error} retry={reload} />
  return <Page title={t("sec.title")} hint={t("sec.hint")}>
    <Settings data={data} save={save} />
    <Trusted data={data} act={act} />
    <Card title={t("sec.quarantine", { n: data.quarantine.length })} hint={t("sec.quarantineHint")}>
      {data.quarantine.length === 0 && <p className="text-sm text-white/50">{t("sec.nobody")}</p>}
      {data.quarantine.map(q => <div key={q.userId} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[.06] p-3">
        <div className="min-w-0"><p className="font-mono text-sm">{q.userId}</p><p className="truncate text-xs text-white/45">{q.reason || t("sec.noReason")} · {t("sec.rolesSaved", { n: q.roles })} · {ago(q.at, locale)}</p></div>
        <ActionButton confirm={t("sec.releaseConfirm")} run={() => act("release", { userId: q.userId })}>{t("sec.release")}</ActionButton>
      </div>)}
    </Card>
    <Card title={t("sec.log")} hint={t("sec.logHint")}>
      {data.logs.length === 0 && <p className="text-sm text-white/50">{t("sec.noEvents")}</p>}
      <ul className="divide-y divide-white/[.06] text-sm">
        {data.logs.map((l, i) => <li key={i} className="py-2 first:pt-0 last:pb-0">
          <span className="font-medium">{l.type}</span>{l.userId && <span className="text-white/60"> · {l.userId}</span>}{l.actorId && <span className="text-white/40"> {t("sec.by", { id: l.actorId })}</span>}
          <span className="block truncate text-xs text-white/45">{ago(l.at, locale)}{l.detail ? ` · ${l.detail}` : ""}</span>
        </li>)}
      </ul>
    </Card>
  </Page>
}

function Settings({ data, save }: { data: Data; save: SaveFn }) {
  const t = useMessages(extMessages)
  const s = useDraft(data.settings.security, v => save({ security: v }))
  const set = (p: Partial<Data["settings"]["security"]>) => s.set(x => ({ ...x, ...p }))
  return <Form title={t("settings")} state={s}>
    <div className="grid min-w-0 gap-5">
      <Field label={t("sec.quarantineRole")} hint={t("sec.quarantineRoleHint")}><RoleSelect assignable optional={t("sec.createAuto")} roles={data.meta.roles} value={s.draft.quarantineRoleId} onChange={quarantineRoleId => set({ quarantineRoleId })} /></Field>
      <Field label={t("sec.logChannel")}><ChannelSelect channels={data.meta.channels} optional={t("none")} value={s.draft.logChannelId} onChange={logChannelId => set({ logChannelId })} /></Field>
    </div>
    <Field label={t("sec.minDays")} hint={t("sec.minDaysHint")}><Num wide value={s.draft.minAccountDays} min={0} max={365} onChange={minAccountDays => set({ minAccountDays })} /></Field>
  </Form>
}

function Trusted({ data, act }: { data: Data; act: ActFn }) {
  const [id, setId] = useState("")
  const [msg, setMsg] = useState<string | null>(null)
  const t = useMessages(extMessages)
  const errorText = useErrorText()
  return <Card title={t("sec.trusted", { n: data.trusted.length })} hint={t("sec.trustedHint")}>
    {!data.canManageTrust && <Notice>{t("sec.trustedOnly")}</Notice>}
    {data.trusted.map(u => <div key={u} className="flex items-center justify-between gap-3 rounded-xl border border-white/[.06] p-3">
      <span className="font-mono text-sm">{u}</span>
      {data.canManageTrust && <ActionButton danger icon="delete" run={() => act("trustRemove", { userId: u })}>{t("remove")}</ActionButton>}
    </div>)}
    {data.canManageTrust && <div className="flex flex-wrap items-center gap-3">
      <div className="w-64"><IdList max={1} value={id ? [id] : []} onChange={ids => setId(ids[0] ?? "")} /></div>
      <button type="button" className={btnPrimary} disabled={id.length < 17} onClick={async () => { const err = await act("trustAdd", { userId: id }); setMsg(err); if (!err) setId("") }}>{t("sec.trust")}</button>
    </div>}
    {msg && <p className="text-sm text-rose-300">{errorText(msg)}</p>}
  </Card>
}

/* ---------------- Tickets ---------------- */
export function TicketsExtra({ guildId }: { guildId: string }) {
  const { data, error, reload, save, act } = useSection<Data>(guildId, "security")
  const t = useMessages(extMessages)
  const locale = useLocale()
  if (!data) return <Loading error={error} retry={reload} />
  return <Page title={t("tickets.title")} hint={t("tickets.hint")}>
    <Staff data={data} save={save} />
    <Topics data={data} save={save} />
    <Priorities data={data} act={act} />
    <Card title={t("tickets.transcripts")} hint={t("tickets.transcriptsHint")}>
      {data.transcripts.length === 0 && <p className="text-sm text-white/50">{t("tickets.noTranscripts")}</p>}
      <ul className="divide-y divide-white/[.06] text-sm">
        {data.transcripts.map(item => <li key={item.caseId} className="flex flex-wrap items-center justify-between gap-3 py-2 first:pt-0 last:pb-0">
          <span>{t("tickets.number", { n: item.caseId })}<span className="text-xs text-white/45"> · {ago(item.closedAt, locale)}{item.rating ? ` · ${item.rating}★` : ""}</span></span>
          {item.url ? <a className="text-brand-200 underline" href={item.url} target="_blank" rel="noreferrer">{t("tickets.open")}</a> : <span className="text-white/40">{t("tickets.unavailable")}</span>}
        </li>)}
      </ul>
    </Card>
  </Page>
}

function Staff({ data, save }: { data: Data; save: SaveFn }) {
  const t = useMessages(extMessages)
  const s = useDraft(data.settings.tickets, v => save({ tickets: v }))
  return <Form title={t("tickets.staff")} state={s}>
    <Field label={t("tickets.staffRoles", { n: s.draft.staffRoles.length })}><MultiPick options={rolePick(data.meta)} value={s.draft.staffRoles} max={10} empty={t("noRoles")} onChange={staffRoles => s.set(x => ({ ...x, staffRoles }))} /></Field>
    <Field label={t("tickets.blockedRoles")}><MultiPick options={rolePick(data.meta)} value={s.draft.blacklistRoles} max={30} empty={t("noRoles")} onChange={blacklistRoles => s.set(x => ({ ...x, blacklistRoles }))} /></Field>
    <Field label={t("tickets.blockedUsers")} hint={t("tickets.upTo100")}><IdList value={s.draft.blacklistUsers} max={100} onChange={blacklistUsers => s.set(x => ({ ...x, blacklistUsers }))} /></Field>
  </Form>
}

function Topics({ data, save }: { data: Data; save: SaveFn }) {
  const t = useMessages(extMessages)
  const flat = data.topics.flatMap(p => p.options.map(o => ({ panelId: p.panelId, panel: p.name, ...o })))
  const s = useDraft(flat, v => save({ topics: v.filter((topic, i) => JSON.stringify(topic) !== JSON.stringify(flat[i])).map(({ panelId, optionId, label, description, emoji }) => ({ panelId, optionId, label, description: description || null, emoji: emoji || null })) }))
  const set = (i: number, p: Partial<(typeof flat)[number]>) => s.set(x => x.map((y, j) => (j === i ? { ...y, ...p } : y)))
  return <Form title={t("tickets.topics")} hint={t("tickets.topicsHint")} state={s}>
    {s.draft.length === 0 && <p className="text-sm text-white/50">{t("tickets.noPanels")}</p>}
    {s.draft.map((topic, i) => <div key={`${topic.panelId}:${topic.optionId}`} className="grid gap-3 rounded-xl border border-white/[.06] p-4 sm:grid-cols-[1fr_1fr_5rem]">
      <p className="text-xs text-white/45 sm:col-span-3">{t("tickets.panel", { name: topic.panel })}</p>
      <Field label={t("name")}><Text value={topic.label} max={80} onChange={label => set(i, { label })} /></Field>
      <Field label={t("description")}><Text value={topic.description ?? ""} max={100} onChange={description => set(i, { description })} /></Field>
      <Field label={t("emoji")}><Text value={topic.emoji ?? ""} max={40} onChange={emoji => set(i, { emoji })} /></Field>
    </div>)}
  </Form>
}

function Priorities({ data, act }: { data: Data; act: ActFn }) {
  const [msg, setMsg] = useState<string | null>(null)
  const t = useMessages(extMessages)
  const locale = useLocale()
  const errorText = useErrorText()
  return <Card title={t("tickets.priorities")} hint={t("tickets.prioritiesHint")}>
    {data.priorities.length === 0 && <p className="text-sm text-white/50">{t("tickets.noPriorities")}</p>}
    {data.priorities.map(p => <div key={p.channelId} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[.06] p-3">
      <div><p className="text-sm"># {nameOf(data.meta.all, p.channelId)}</p><p className="text-xs text-white/45">{ago(p.updatedAt, locale)}</p></div>
      <div className="w-40"><Select value={p.priority} onChange={async priority => setMsg(await act("ticketPriority", { channelId: p.channelId, priority }))} options={data.priorityLevels.map(l => ({ id: l, label: ["low", "normal", "high", "urgent"].includes(l) ? t(`priority.${l}` as ExtKey) : l }))} /></div>
    </div>)}
    {msg && <p className="text-sm text-rose-300">{errorText(msg)}</p>}
  </Card>
}
