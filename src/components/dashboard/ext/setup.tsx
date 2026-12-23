"use client"

import { useState } from "react"
import { Plus, Trash2 } from "lucide-react"
import {
  ActionButton, Card, ChannelSelect, Field, Form, IdList, LineList, Loading, MultiPick, Notice, Num, Page, RoleSelect, Row, Select, Switch, Text,
  ago, btn, btnPrimary, chanPick, input, nameOf, rolePick, useDraft, useSection, type Base, type Meta,
} from "./ui"

type Access = { kind: "command" | "module"; target: string; disabled: boolean; allowRoles: string[]; denyRoles: string[]; allowChannels: string[]; denyChannels: string[] }
type Filter = { enabled?: boolean; punish?: number; list?: string[]; whitelist?: string[]; limit?: number; percent?: number; min?: number; count?: number; seconds?: number; exemptRoles?: string[]; exemptChannels?: string[] }
type Settings = {
  settings: { deleteInvoker: boolean; quietDenied: boolean }
  staffRoles: string[]
  aliases: { alias: string; command: string }[]
  ignore: { channels: string[]; users: string[]; roles: string[] }
  disabled: { channelId: string; all: boolean; commands: string[] }[]
  access: Access[]
  filters: Record<string, Filter & { roles?: string[]; channels?: string[] }>
  honeypots: { channelId: string; action: "ban" | "kick" | "timeout" | "delete" }[]
  imageOnly: { channelId: string; captions: boolean }[]
  pins: { archiveChannel: string | null; auto: boolean }
  badge: { roleId: string | null; channelId: string | null; message: string }
}
type Data = Base & {
  settings: Settings; filterIds: string[]; commands: string[]
  sticky: { channelId: string; text: string }[]
  pagination: { name: string; pages: string[] }[]
  autoresponderExtras: { trigger: string; addRoles: string[]; removeRoles: string[]; channels: string[] }[]
  backups: { name: string; by: string | null; createdAt: string }[]; maxBackups: number
}
type SaveFn = (c: unknown) => Promise<string | null>
type ActFn = (a: string, b?: unknown) => Promise<string | null>

function useSetup(guildId: string) { return useSection<Data>(guildId, "setup") }
const remove = <T,>(list: T[], i: number) => list.filter((_, j) => j !== i)
const patchAt = <T,>(list: T[], i: number, p: Partial<T>) => list.map((x, j) => (j === i ? { ...x, ...p } : x))

/* ---------------- Access ---------------- */
export function SetupAccess({ guildId, aliases }: { guildId: string; aliases?: boolean }) {
  const { data, error, reload, save } = useSetup(guildId)
  if (!data) return <Loading error={error} retry={reload} />
  if (aliases) return <Page title="Command Aliases" hint="Manage command aliases for this server.">
    <Aliases data={data} save={save} />
  </Page>
  return <Page title="Access" hint="Who can use which commands, staff roles and ignored members.">
    <General data={data} save={save} />
    <AccessRules data={data} save={save} />
    <Ignore data={data} save={save} />
    <Disabled data={data} save={save} />
  </Page>
}

export function StaffRoles({ guildId }: { guildId: string }) {
  const { data, error, reload, save } = useSetup(guildId)
  return data ? <General data={data} save={save} /> : <Loading error={error} retry={reload} />
}

function General({ data, save }: { data: Data; save: SaveFn }) {
  const s = useDraft({ settings: data.settings.settings, staffRoles: data.settings.staffRoles }, v => save(v))
  return <Form title="General" state={s}>
    <Row title="Delete command messages" hint="Remove the message that triggered a prefix command."><Switch label="Delete command messages" checked={s.draft.settings.deleteInvoker} onChange={deleteInvoker => s.set(x => ({ ...x, settings: { ...x.settings, deleteInvoker } }))} /></Row>
    <Row title="Quiet denials" hint="Don't reply when someone isn't allowed to use a command."><Switch label="Quiet denials" checked={s.draft.settings.quietDenied} onChange={quietDenied => s.set(x => ({ ...x, settings: { ...x.settings, quietDenied } }))} /></Row>
    <Field label={`Staff roles (${s.draft.staffRoles.length}/20)`} hint="Skip access rules, ignore lists and filters">
      <MultiPick options={rolePick(data.meta)} value={s.draft.staffRoles} max={20} empty="No roles." onChange={staffRoles => s.set(x => ({ ...x, staffRoles }))} />
    </Field>
  </Form>
}

function AccessRules({ data, save }: { data: Data; save: SaveFn }) {
  const s = useDraft(data.settings.access, v => save({ access: v }))
  const { meta } = data
  return <Form title="Command and module rules" hint="Allow or deny a command (or a whole module) by role and channel." state={s}>
    <datalist id="cmd-list">{data.commands.map(c => <option key={c} value={c} />)}</datalist>
    {s.draft.length === 0 && <p className="text-sm text-white/50">No rules yet.</p>}
    {s.draft.map((r, i) => <details key={i} className="rounded-xl border border-white/[.06] p-4">
      <summary className="cursor-pointer text-sm font-medium">{r.kind} · {r.target || "new rule"}{r.disabled ? " · disabled" : ""}</summary>
      <div className="mt-4 space-y-4">
        <div className="grid min-w-0 gap-4">
          <Field label="Type"><Select value={r.kind} onChange={kind => s.set(x => patchAt(x, i, { kind }))} options={[{ id: "command", label: "Command" }, { id: "module", label: "Module" }]} /></Field>
          <Field label="Name"><input list="cmd-list" className={`${input} font-mono`} value={r.target} maxLength={40} onChange={e => s.set(x => patchAt(x, i, { target: e.target.value.toLowerCase() }))} /></Field>
          <Field label="Disabled everywhere"><Switch label="Disabled" checked={r.disabled} onChange={disabled => s.set(x => patchAt(x, i, { disabled }))} /></Field>
        </div>
        <div className="grid min-w-0 gap-4">
          <Field label="Only these roles"><MultiPick options={rolePick(meta)} value={r.allowRoles} max={20} empty="No roles." onChange={allowRoles => s.set(x => patchAt(x, i, { allowRoles }))} /></Field>
          <Field label="Never these roles"><MultiPick options={rolePick(meta)} value={r.denyRoles} max={20} empty="No roles." onChange={denyRoles => s.set(x => patchAt(x, i, { denyRoles }))} /></Field>
          <Field label="Only in these channels"><MultiPick channels options={chanPick(meta.all)} value={r.allowChannels} max={30} empty="No channels." onChange={allowChannels => s.set(x => patchAt(x, i, { allowChannels }))} /></Field>
          <Field label="Never in these channels"><MultiPick channels options={chanPick(meta.all)} value={r.denyChannels} max={30} empty="No channels." onChange={denyChannels => s.set(x => patchAt(x, i, { denyChannels }))} /></Field>
        </div>
        <button type="button" className={btn} onClick={() => s.set(x => remove(x, i))}><Trash2 size={14} />Remove rule</button>
      </div>
    </details>)}
    {s.draft.length < 100 && <button type="button" className={btn} onClick={() => s.set(x => [...x, { kind: "command", target: "", disabled: false, allowRoles: [], denyRoles: [], allowChannels: [], denyChannels: [] }])}><Plus size={14} />Add rule</button>}
  </Form>
}

function Aliases({ data, save }: { data: Data; save: SaveFn }) {
  const s = useDraft(data.settings.aliases, v => save({ aliases: v }))
  return <Form title="Aliases" hint="Prefix shortcuts for this server. The command can include arguments." state={s}>
    {s.draft.map((a, i) => <div key={i} className="flex flex-wrap items-center gap-3">
      <input className={`${input} w-36 font-mono`} placeholder="alias" maxLength={32} value={a.alias} onChange={e => s.set(x => patchAt(x, i, { alias: e.target.value.toLowerCase() }))} />
      <input className={`${input} min-w-48 flex-1 font-mono`} placeholder="command and arguments" maxLength={200} value={a.command} onChange={e => s.set(x => patchAt(x, i, { command: e.target.value }))} />
      <button type="button" className={btn} aria-label="Remove" onClick={() => s.set(x => remove(x, i))}><Trash2 size={14} /></button>
    </div>)}
    {s.draft.length === 0 && <p className="text-sm text-white/50">No aliases.</p>}
    {s.draft.length < 50 && <button type="button" className={btn} onClick={() => s.set(x => [...x, { alias: "", command: "" }])}><Plus size={14} />Add alias</button>}
  </Form>
}

function Ignore({ data, save }: { data: Data; save: SaveFn }) {
  const s = useDraft(data.settings.ignore, v => save({ ignore: v }))
  return <Form title="Ignored" hint="lowest doesn't respond to commands from these channels, roles or users." state={s}>
    <Field label="Channels"><MultiPick channels options={chanPick(data.meta.all)} value={s.draft.channels} max={100} empty="No channels." onChange={channels => s.set(x => ({ ...x, channels }))} /></Field>
    <Field label="Roles"><MultiPick options={rolePick(data.meta)} value={s.draft.roles} max={50} empty="No roles." onChange={roles => s.set(x => ({ ...x, roles }))} /></Field>
    <Field label="Users" hint="Up to 100 members"><IdList value={s.draft.users} max={100} onChange={users => s.set(x => ({ ...x, users }))} /></Field>
  </Form>
}

function Disabled({ data, save }: { data: Data; save: SaveFn }) {
  const s = useDraft(data.settings.disabled, v => save({ disabled: v }))
  return <Form title="Disabled commands by channel" hint="Turn all commands, or only some, off in a channel." state={s}>
    {s.draft.map((d, i) => <div key={i} className="space-y-3 rounded-xl border border-white/[.06] p-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-48 flex-1"><ChannelSelect channels={data.meta.all} value={d.channelId || null} onChange={channelId => s.set(x => patchAt(x, i, { channelId: channelId ?? "" }))} prefix="" /></div>
        <label className="flex items-center gap-2 text-sm"><Switch label="All commands" checked={d.all} onChange={all => s.set(x => patchAt(x, i, { all }))} />All commands</label>
        <button type="button" className={btn} aria-label="Remove" onClick={() => s.set(x => remove(x, i))}><Trash2 size={14} /></button>
      </div>
      {!d.all && <LineList value={d.commands} max={100} itemMax={40} placeholder="One command name per line" onChange={commands => s.set(x => patchAt(x, i, { commands }))} />}
    </div>)}
    {s.draft.length === 0 && <p className="text-sm text-white/50">Nothing disabled.</p>}
    {s.draft.length < 50 && <button type="button" className={btn} onClick={() => s.set(x => [...x, { channelId: data.meta.all[0]?.id ?? "", all: true, commands: [] }])}><Plus size={14} />Add channel</button>}
  </Form>
}

/* ---------------- Filters ---------------- */
const FILTER_UI: Record<string, { label: string; hint: string; fields: ("list" | "whitelist" | "limit" | "percent" | "min" | "count" | "seconds")[]; names: Partial<Record<string, string>> }> = {
  words: { label: "Bad words", hint: "Delete messages with blocked words.", fields: ["list"], names: { list: "Blocked words" } },
  links: { label: "Links", hint: "Block links, except allowed domains.", fields: ["whitelist"], names: { whitelist: "Allowed domains" } },
  invites: { label: "Invites", hint: "Block Discord invites.", fields: [], names: {} },
  spam: { label: "Spam", hint: "Too many messages too fast.", fields: ["count", "seconds"], names: { count: "Messages", seconds: "Within seconds" } },
  caps: { label: "Caps", hint: "Messages written in capitals.", fields: ["percent", "min"], names: { percent: "Capitals (%)", min: "Minimum length" } },
  massmention: { label: "Mass mentions", hint: "Too many mentions in a message.", fields: ["limit"], names: { limit: "Mentions allowed" } },
  spoilers: { label: "Spoilers", hint: "Too many spoilers in a message.", fields: ["limit"], names: { limit: "Spoilers allowed" } },
  emoji: { label: "Emoji spam", hint: "Too many emojis in a message.", fields: ["limit"], names: { limit: "Emojis allowed" } },
  regex: { label: "Regex", hint: "Block messages that match a pattern.", fields: ["list"], names: { list: "Patterns" } },
  musicfiles: { label: "Music files", hint: "Block audio file uploads.", fields: [], names: {} },
}
// Same defaults the bot applies (core/filterScan.js).
const DEFAULT_NUM = { limit: 5, percent: 70, min: 10, count: 5, seconds: 6 }
const DEFAULT_LIMIT: Partial<Record<string, number>> = { spoilers: 3, emoji: 10 }

export function SetupFilters({ guildId }: { guildId: string }) {
  const { data, error, reload, save } = useSetup(guildId)
  if (!data) return <Loading error={error} retry={reload} />
  return <FiltersForm data={data} save={save} />
}

function FiltersForm({ data, save }: { data: Data; save: SaveFn }) {
  const normalized = Object.fromEntries(data.filterIds.map(id => {
    const f = data.settings.filters[id] ?? {}
    const ui = FILTER_UI[id]
    const out: Filter = { enabled: Boolean(f.enabled), punish: f.punish ?? 0, exemptRoles: f.exemptRoles ?? [], exemptChannels: f.exemptChannels ?? [] }
    for (const k of ui?.fields ?? []) {
      if (k === "list" || k === "whitelist") out[k] = f[k] ?? []
      else out[k] = f[k] ?? (k === "limit" ? DEFAULT_LIMIT[id] : undefined) ?? DEFAULT_NUM[k]
    }
    return [id, out]
  }))
  const exempt = { roles: data.settings.filters.exempt?.roles ?? [], channels: data.settings.filters.exempt?.channels ?? [] }
  const s = useDraft({ exempt, filters: normalized }, v => save({ filters: { exempt: v.exempt, ...v.filters } }))
  const setF = (id: string, p: Filter) => s.set(x => ({ ...x, filters: { ...x.filters, [id]: { ...x.filters[id], ...p } } }))
  return <Page title="Chat filters" hint="Delete or punish messages that break the rules. Staff roles skip every filter.">
    <Form title="Exempt from all filters" state={s}>
      <div className="grid min-w-0 gap-4">
        <Field label="Roles"><MultiPick options={rolePick(data.meta)} value={s.draft.exempt.roles} max={30} empty="No roles." onChange={roles => s.set(x => ({ ...x, exempt: { ...x.exempt, roles } }))} /></Field>
        <Field label="Channels"><MultiPick channels options={chanPick(data.meta.all)} value={s.draft.exempt.channels} max={50} empty="No channels." onChange={channels => s.set(x => ({ ...x, exempt: { ...x.exempt, channels } }))} /></Field>
      </div>
      {data.filterIds.map(id => {
        const f = s.draft.filters[id]
        const ui = FILTER_UI[id] ?? { label: id, hint: "", fields: [], names: {} }
        return <details key={id} className="rounded-xl border border-white/[.06] p-4">
          <summary className="flex cursor-pointer items-center justify-between gap-3 text-sm font-medium">{ui.label}<span className={f.enabled ? "text-emerald-300" : "text-white/40"}>{f.enabled ? "On" : "Off"}</span></summary>
          <div className="mt-4 space-y-4">
            <Row title="Enabled" hint={ui.hint}><Switch label={ui.label} checked={Boolean(f.enabled)} onChange={enabled => setF(id, { enabled })} /></Row>
            <Field label="Timeout (minutes)" hint="0 = only delete the message"><Num wide value={f.punish ?? 0} min={0} max={40320} onChange={punish => setF(id, { punish })} /></Field>
            {ui.fields.map(k => k === "list" || k === "whitelist"
              ? <Field key={k} label={ui.names[k] ?? k}><LineList value={f[k] ?? []} max={200} itemMax={100} onChange={v => setF(id, { [k]: v })} /></Field>
              : <Field key={k} label={ui.names[k] ?? k}><Num wide value={f[k] ?? 1} min={1} max={k === "percent" ? 100 : k === "seconds" ? 3600 : 1000} onChange={v => setF(id, { [k]: v })} /></Field>)}
            <div className="grid min-w-0 gap-4">
              <Field label="Exempt roles"><MultiPick options={rolePick(data.meta)} value={f.exemptRoles ?? []} max={20} empty="No roles." onChange={exemptRoles => setF(id, { exemptRoles })} /></Field>
              <Field label="Exempt channels"><MultiPick channels options={chanPick(data.meta.all)} value={f.exemptChannels ?? []} max={20} empty="No channels." onChange={exemptChannels => setF(id, { exemptChannels })} /></Field>
            </div>
          </div>
        </details>
      })}
    </Form>
  </Page>
}

/* ---------------- Channels ---------------- */
export function SetupChannels({ guildId }: { guildId: string }) {
  const { data, error, reload, save, act } = useSetup(guildId)
  if (!data) return <Loading error={error} retry={reload} />
  return <Page title="Channels and messages" hint="Sticky messages, image-only channels, honeypots, pins, the server badge, paginations and autoresponder extras.">
    <Sticky data={data} act={act} />
    <ImageOnly data={data} save={save} />
    <Honeypots data={data} save={save} />
    <PinsBadge data={data} save={save} />
    <Paginations data={data} act={act} />
    <Extras data={data} act={act} />
  </Page>
}

function Sticky({ data, act }: { data: Data; act: ActFn }) {
  const [channelId, setChannel] = useState<string | null>(null)
  const [text, setText] = useState("")
  const [error, setError] = useState<string | null>(null)
  return <Card title={`Sticky messages (${data.sticky.length}/15)`} hint="Re-posted at the bottom of a channel as people talk. One per channel.">
    {data.sticky.map(s => <div key={s.channelId} className="flex items-start justify-between gap-3 rounded-xl border border-white/[.06] p-3">
      <div className="min-w-0"><p className="text-sm font-medium"># {nameOf(data.meta.all, s.channelId)}</p><p className="whitespace-pre-wrap break-words text-sm text-white/60">{s.text}</p></div>
      <ActionButton danger icon="delete" run={() => act("stickyRemove", { channelId: s.channelId })}>Remove</ActionButton>
    </div>)}
    <div className="space-y-3">
      <ChannelSelect channels={data.meta.channels} value={channelId} onChange={setChannel} />
      <Text area value={text} max={2000} onChange={setText} placeholder="Message" />
      <button type="button" className={btnPrimary} disabled={!channelId || !text.trim()} onClick={async () => {
        const err = await act("stickySave", { channelId, text })
        setError(err); if (!err) { setText(""); setChannel(null) }
      }}>Save sticky message</button>
      {error && <p className="text-sm text-rose-300">{error}</p>}
    </div>
  </Card>
}

function ImageOnly({ data, save }: { data: Data; save: SaveFn }) {
  const s = useDraft(data.settings.imageOnly, v => save({ imageOnly: v }))
  return <Form title="Image-only channels" hint="Messages without an image are deleted." state={s}>
    {s.draft.map((c, i) => <div key={i} className="flex flex-wrap items-center gap-3">
      <div className="min-w-48 flex-1"><ChannelSelect channels={data.meta.channels} value={c.channelId || null} onChange={channelId => s.set(x => patchAt(x, i, { channelId: channelId ?? "" }))} /></div>
      <label className="flex items-center gap-2 text-sm"><Switch label="Allow captions" checked={c.captions} onChange={captions => s.set(x => patchAt(x, i, { captions }))} />Allow captions</label>
      <button type="button" className={btn} aria-label="Remove" onClick={() => s.set(x => remove(x, i))}><Trash2 size={14} /></button>
    </div>)}
    {s.draft.length < 20 && <button type="button" className={btn} onClick={() => s.set(x => [...x, { channelId: data.meta.channels[0]?.id ?? "", captions: true }])}><Plus size={14} />Add channel</button>}
  </Form>
}

function Honeypots({ data, save }: { data: Data; save: SaveFn }) {
  const s = useDraft(data.settings.honeypots, v => save({ honeypots: v }))
  return <Form title="Honeypot channels" hint="Anyone who writes in one is punished. Great against spam bots." state={s}>
    {s.draft.map((h, i) => <div key={i} className="flex flex-wrap items-center gap-3">
      <div className="min-w-48 flex-1"><ChannelSelect channels={data.meta.channels} value={h.channelId || null} onChange={channelId => s.set(x => patchAt(x, i, { channelId: channelId ?? "" }))} /></div>
      <div className="w-40"><Select value={h.action} onChange={action => s.set(x => patchAt(x, i, { action }))} options={[{ id: "ban", label: "Ban" }, { id: "kick", label: "Kick" }, { id: "timeout", label: "Timeout" }, { id: "delete", label: "Delete only" }]} /></div>
      <button type="button" className={btn} aria-label="Remove" onClick={() => s.set(x => remove(x, i))}><Trash2 size={14} /></button>
    </div>)}
    {s.draft.length < 10 && <button type="button" className={btn} onClick={() => s.set(x => [...x, { channelId: data.meta.channels[0]?.id ?? "", action: "ban" as const }])}><Plus size={14} />Add honeypot</button>}
  </Form>
}

function PinsBadge({ data, save }: { data: Data; save: SaveFn }) {
  const s = useDraft({ pins: data.settings.pins, badge: data.settings.badge }, v => save(v))
  return <Form title="Pins and badge" state={s}>
    <Row title="Auto-archive pins" hint="Copy pinned messages to the archive channel."><Switch label="Auto-archive pins" checked={s.draft.pins.auto} onChange={auto => s.set(x => ({ ...x, pins: { ...x.pins, auto } }))} /></Row>
    <Field label="Pin archive channel"><ChannelSelect channels={data.meta.channels} optional="Off" value={s.draft.pins.archiveChannel} onChange={archiveChannel => s.set(x => ({ ...x, pins: { ...x.pins, archiveChannel } }))} /></Field>
    <div className="grid min-w-0 gap-5">
      <Field label="Badge role"><RoleSelect assignable optional="Off" roles={data.meta.roles} value={s.draft.badge.roleId} onChange={roleId => s.set(x => ({ ...x, badge: { ...x.badge, roleId } }))} /></Field>
      <Field label="Badge channel"><ChannelSelect channels={data.meta.channels} optional="Off" value={s.draft.badge.channelId} onChange={channelId => s.set(x => ({ ...x, badge: { ...x.badge, channelId } }))} /></Field>
    </div>
    <Field label="Badge message"><Text area max={1000} value={s.draft.badge.message} onChange={message => s.set(x => ({ ...x, badge: { ...x.badge, message } }))} /></Field>
  </Form>
}

function Paginations({ data, act }: { data: Data; act: ActFn }) {
  const [name, setName] = useState("")
  const [pages, setPages] = useState("")
  const [error, setError] = useState<string | null>(null)
  return <Card title={`Paginations (${data.pagination.length}/20)`} hint="Multi-page messages, up to 15 pages. Separate pages with a line containing only ---.">
    {data.pagination.map(p => <div key={p.name} className="flex items-center justify-between gap-3 rounded-xl border border-white/[.06] p-3">
      <div className="min-w-0"><p className="font-mono text-sm">{p.name}</p><p className="text-xs text-white/45">{p.pages.length} pages</p></div>
      <div className="flex gap-2">
        <button type="button" className={btn} onClick={() => { setName(p.name); setPages(p.pages.join("\n---\n")) }}>Edit</button>
        <ActionButton danger icon="delete" run={() => act("paginationRemove", { name: p.name })}>Remove</ActionButton>
      </div>
    </div>)}
    <div className="space-y-3">
      <Text value={name} max={32} onChange={v => setName(v.toLowerCase())} placeholder="name" mono />
      <Text area value={pages} max={20000} onChange={setPages} placeholder={"Page one\n---\nPage two"} />
      <button type="button" className={btnPrimary} disabled={!name.trim() || !pages.trim()} onClick={async () => {
        const err = await act("paginationSave", { name, pages: pages.split(/\n---\n/).map(p => p.trim()).filter(Boolean) })
        setError(err); if (!err) { setName(""); setPages("") }
      }}>Save pagination</button>
      {error && <p className="text-sm text-rose-300">{error}</p>}
    </div>
  </Card>
}

export function ResponseExtras({ guildId }: { guildId: string }) {
  const { data, error, reload, act } = useSetup(guildId)
  return data ? <Extras data={data} act={act} /> : <Loading error={error} retry={reload} />
}

function Extras({ data, act }: { data: Data; act: ActFn }) {
  const [trigger, setTrigger] = useState("")
  const [add, setAdd] = useState<string[]>([])
  const [rem, setRem] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)
  const roles = (meta: Meta) => rolePick(meta, true)
  return <Card title="Autoresponder extras" hint="When an autoresponder trigger is used, also give or remove roles.">
    {data.autoresponderExtras.map(e => <div key={e.trigger} className="flex items-center justify-between gap-3 rounded-xl border border-white/[.06] p-3">
      <div className="min-w-0"><p className="truncate font-mono text-sm">{e.trigger}</p><p className="text-xs text-white/45">+{e.addRoles.length} / −{e.removeRoles.length} roles</p></div>
      <div className="flex gap-2">
        <button type="button" className={btn} onClick={() => { setTrigger(e.trigger); setAdd(e.addRoles); setRem(e.removeRoles) }}>Edit</button>
        <ActionButton danger icon="delete" run={() => act("autoresponderRemove", { trigger: e.trigger })}>Remove</ActionButton>
      </div>
    </div>)}
    <Text value={trigger} max={100} onChange={setTrigger} placeholder="trigger" />
    <div className="grid min-w-0 gap-4">
      <Field label="Give roles"><MultiPick options={roles(data.meta)} value={add} max={10} empty="No roles." onChange={setAdd} /></Field>
      <Field label="Remove roles"><MultiPick options={roles(data.meta)} value={rem} max={10} empty="No roles." onChange={setRem} /></Field>
    </div>
    <button type="button" className={btnPrimary} disabled={!trigger.trim()} onClick={async () => {
      const err = await act("autoresponderSave", { trigger, addRoles: add, removeRoles: rem })
      setError(err); if (!err) { setTrigger(""); setAdd([]); setRem([]) }
    }}>Save extra</button>
    {error && <p className="text-sm text-rose-300">{error}</p>}
  </Card>
}

/* ---------------- Backups ---------------- */
export function SetupBackups({ guildId }: { guildId: string }) {
  const { data, error, reload, act } = useSetup(guildId)
  const [name, setName] = useState("")
  const [msg, setMsg] = useState<string | null>(null)
  if (!data) return <Loading error={error} retry={reload} />
  return <Page title="Backups" hint="Save and restore this server's lowest configuration (access, filters, aliases, sticky messages, prefix and more).">
    <Card title={`Backups (${data.backups.length}/${data.maxBackups})`}>
      <Notice tone="warn">Restoring replaces the current configuration. It needs the Administrator permission.</Notice>
      {data.backups.length === 0 && <p className="text-sm text-white/50">No backups yet.</p>}
      {data.backups.map(b => <div key={b.name} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[.06] p-3">
        <div><p className="font-mono text-sm">{b.name}</p><p className="text-xs text-white/45">{ago(b.createdAt)}{b.by ? ` · by ${b.by}` : ""}</p></div>
        <div className="flex gap-2">
          <ActionButton confirm={`Restore "${b.name}"? The current configuration will be replaced.`} run={() => act("backupRestore", { name: b.name })}>Restore</ActionButton>
          <ActionButton danger icon="delete" confirm={`Delete "${b.name}"?`} run={() => act("backupDelete", { name: b.name })}>Delete</ActionButton>
        </div>
      </div>)}
      <div className="flex flex-wrap items-center gap-3">
        <div className="w-56"><Text value={name} max={32} onChange={v => setName(v.toLowerCase())} placeholder="name (optional)" mono /></div>
        <button type="button" className={btnPrimary} onClick={async () => { const err = await act("backupCreate", name ? { name } : {}); setMsg(err); if (!err) setName("") }}>Create backup</button>
      </div>
      {msg && <p className="text-sm text-rose-300">{msg}</p>}
    </Card>
  </Page>
}
