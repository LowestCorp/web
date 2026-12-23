"use client"

import { useState } from "react"
import {
  ActionButton, Card, ChannelSelect, Field, Form, IdList, Loading, MultiPick, Notice, Num, Page, RoleSelect, Select, Text, ago, btnPrimary,
  nameOf, rolePick, useDraft, useSection, type Base,
} from "./ui"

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
  if (!data) return <Loading error={error} retry={reload} />
  return <Page title="Antinuke" hint="Quarantine, trusted users and the security log. Use /antinuke config in Discord to manage protection modules.">
    <Settings data={data} save={save} />
    <Trusted data={data} act={act} />
    <Card title={`Quarantine (${data.quarantine.length})`} hint="Quarantined members lose their roles until released.">
      {data.quarantine.length === 0 && <p className="text-sm text-white/50">Nobody is quarantined.</p>}
      {data.quarantine.map(q => <div key={q.userId} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[.06] p-3">
        <div className="min-w-0"><p className="font-mono text-sm">{q.userId}</p><p className="truncate text-xs text-white/45">{q.reason || "No reason"} · {q.roles} roles saved · {ago(q.at)}</p></div>
        <ActionButton confirm="Release this member and give their roles back?" run={() => act("release", { userId: q.userId })}>Release</ActionButton>
      </div>)}
    </Card>
    <Card title="Security log" hint="The latest 50 events. Kept for 90 days.">
      {data.logs.length === 0 && <p className="text-sm text-white/50">No events yet.</p>}
      <ul className="divide-y divide-white/[.06] text-sm">
        {data.logs.map((l, i) => <li key={i} className="py-2 first:pt-0 last:pb-0">
          <span className="font-medium">{l.type}</span>{l.userId && <span className="text-white/60"> · {l.userId}</span>}{l.actorId && <span className="text-white/40"> · by {l.actorId}</span>}
          <span className="block truncate text-xs text-white/45">{ago(l.at)}{l.detail ? ` · ${l.detail}` : ""}</span>
        </li>)}
      </ul>
    </Card>
  </Page>
}

function Settings({ data, save }: { data: Data; save: SaveFn }) {
  const s = useDraft(data.settings.security, v => save({ security: v }))
  const set = (p: Partial<Data["settings"]["security"]>) => s.set(x => ({ ...x, ...p }))
  return <Form title="Settings" state={s}>
    <div className="grid min-w-0 gap-5">
      <Field label="Quarantine role" hint="Created automatically if empty"><RoleSelect assignable optional="Create automatically" roles={data.meta.roles} value={s.draft.quarantineRoleId} onChange={quarantineRoleId => set({ quarantineRoleId })} /></Field>
      <Field label="Security log channel"><ChannelSelect channels={data.meta.channels} optional="None" value={s.draft.logChannelId} onChange={logChannelId => set({ logChannelId })} /></Field>
    </div>
    <Field label="Flag accounts younger than (days)" hint="0 = off"><Num wide value={s.draft.minAccountDays} min={0} max={365} onChange={minAccountDays => set({ minAccountDays })} /></Field>
  </Form>
}

function Trusted({ data, act }: { data: Data; act: ActFn }) {
  const [id, setId] = useState("")
  const [msg, setMsg] = useState<string | null>(null)
  return <Card title={`Trusted users (${data.trusted.length})`} hint="Antinuke ignores these users.">
    {!data.canManageTrust && <Notice>Only the server owner or an antinuke admin can change this list.</Notice>}
    {data.trusted.map(u => <div key={u} className="flex items-center justify-between gap-3 rounded-xl border border-white/[.06] p-3">
      <span className="font-mono text-sm">{u}</span>
      {data.canManageTrust && <ActionButton danger icon="delete" run={() => act("trustRemove", { userId: u })}>Remove</ActionButton>}
    </div>)}
    {data.canManageTrust && <div className="flex flex-wrap items-center gap-3">
      <div className="w-64"><IdList max={1} value={id ? [id] : []} onChange={ids => setId(ids[0] ?? "")} /></div>
      <button type="button" className={btnPrimary} disabled={id.length < 17} onClick={async () => { const err = await act("trustAdd", { userId: id }); setMsg(err); if (!err) setId("") }}>Trust</button>
    </div>}
    {msg && <p className="text-sm text-rose-300">{msg}</p>}
  </Card>
}

/* ---------------- Tickets ---------------- */
export function TicketsExtra({ guildId }: { guildId: string }) {
  const { data, error, reload, save, act } = useSection<Data>(guildId, "security")
  if (!data) return <Loading error={error} retry={reload} />
  return <Page title="Tickets" hint="Staff, blocked members, topic names, priorities and transcripts. Panels are created with the ticket commands.">
    <Staff data={data} save={save} />
    <Topics data={data} save={save} />
    <Priorities data={data} act={act} />
    <Card title="Transcripts" hint="Latest closed tickets with a saved transcript.">
      {data.transcripts.length === 0 && <p className="text-sm text-white/50">No transcripts yet.</p>}
      <ul className="divide-y divide-white/[.06] text-sm">
        {data.transcripts.map(t => <li key={t.caseId} className="flex flex-wrap items-center justify-between gap-3 py-2 first:pt-0 last:pb-0">
          <span>Ticket #{t.caseId}<span className="text-xs text-white/45"> · {ago(t.closedAt)}{t.rating ? ` · ${t.rating}★` : ""}</span></span>
          {t.url ? <a className="text-brand-200 underline" href={t.url} target="_blank" rel="noreferrer">Open transcript</a> : <span className="text-white/40">Unavailable</span>}
        </li>)}
      </ul>
    </Card>
  </Page>
}

function Staff({ data, save }: { data: Data; save: SaveFn }) {
  const s = useDraft(data.settings.tickets, v => save({ tickets: v }))
  return <Form title="Staff and blacklist" state={s}>
    <Field label={`Staff roles (${s.draft.staffRoles.length}/10)`}><MultiPick options={rolePick(data.meta)} value={s.draft.staffRoles} max={10} empty="No roles." onChange={staffRoles => s.set(x => ({ ...x, staffRoles }))} /></Field>
    <Field label="Blocked roles"><MultiPick options={rolePick(data.meta)} value={s.draft.blacklistRoles} max={30} empty="No roles." onChange={blacklistRoles => s.set(x => ({ ...x, blacklistRoles }))} /></Field>
    <Field label="Blocked users" hint="Up to 100 members"><IdList value={s.draft.blacklistUsers} max={100} onChange={blacklistUsers => s.set(x => ({ ...x, blacklistUsers }))} /></Field>
  </Form>
}

function Topics({ data, save }: { data: Data; save: SaveFn }) {
  const flat = data.topics.flatMap(p => p.options.map(o => ({ panelId: p.panelId, panel: p.name, ...o })))
  const s = useDraft(flat, v => save({ topics: v.filter((t, i) => JSON.stringify(t) !== JSON.stringify(flat[i])).map(({ panelId, optionId, label, description, emoji }) => ({ panelId, optionId, label, description: description || null, emoji: emoji || null })) }))
  const set = (i: number, p: Partial<(typeof flat)[number]>) => s.set(x => x.map((y, j) => (j === i ? { ...y, ...p } : y)))
  return <Form title="Topics" hint="Rename the options people pick when they open a ticket." state={s}>
    {s.draft.length === 0 && <p className="text-sm text-white/50">No ticket panels yet.</p>}
    {s.draft.map((t, i) => <div key={`${t.panelId}:${t.optionId}`} className="grid gap-3 rounded-xl border border-white/[.06] p-4 sm:grid-cols-[1fr_1fr_5rem]">
      <p className="text-xs text-white/45 sm:col-span-3">Panel: {t.panel}</p>
      <Field label="Name"><Text value={t.label} max={80} onChange={label => set(i, { label })} /></Field>
      <Field label="Description"><Text value={t.description ?? ""} max={100} onChange={description => set(i, { description })} /></Field>
      <Field label="Emoji"><Text value={t.emoji ?? ""} max={40} onChange={emoji => set(i, { emoji })} /></Field>
    </div>)}
  </Form>
}

function Priorities({ data, act }: { data: Data; act: ActFn }) {
  const [msg, setMsg] = useState<string | null>(null)
  return <Card title="Ticket priorities" hint="Set a priority from a ticket with the priority command. You can change recent ones here.">
    {data.priorities.length === 0 && <p className="text-sm text-white/50">No priorities set.</p>}
    {data.priorities.map(p => <div key={p.channelId} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[.06] p-3">
      <div><p className="text-sm"># {nameOf(data.meta.all, p.channelId)}</p><p className="text-xs text-white/45">{ago(p.updatedAt)}</p></div>
      <div className="w-40"><Select value={p.priority} onChange={async priority => setMsg(await act("ticketPriority", { channelId: p.channelId, priority }))} options={data.priorityLevels.map(l => ({ id: l, label: l }))} /></div>
    </div>)}
    {msg && <p className="text-sm text-rose-300">{msg}</p>}
  </Card>
}
