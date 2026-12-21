"use client"

import { Plus, Trash2 } from "lucide-react"
import {
  ActionButton, Card, ChannelSelect, Field, Form, Loading, Notice, Page, RoleSelect, Text, ago, btn, input, useDraft, useSection,
  type Base,
} from "./ui"

type Invoke = Record<string, { dm?: string; channel?: string }>
type Settings = {
  jailRoleId: string | null; jailChannelId: string | null; imuteRoleId: string | null; rmuteRoleId: string | null
  invoke: Invoke; restrictions: { command: string; roleId: string }[]
}
type Data = Base & {
  settings: Settings; invokeActions: string[]; invokeVariables: string[]
  hardbans: { userId: string; userTag: string | null; reason: string; createdAt: string }[]
}

export function Moderation({ guildId }: { guildId: string }) {
  const { data, error, reload, save, act } = useSection<Data>(guildId, "moderation")
  if (!data) return <Loading error={error} retry={reload} />
  return <Page title="Moderation" hint="Jail, mute roles, punishment messages, restricted commands and hardbans.">
    <Roles data={data} save={save} />
    <InvokeEditor data={data} save={save} />
    <Restrictions data={data} save={save} />
    <Card title="Hardbans" hint="These members are banned again if they are ever unbanned.">
      {data.hardbans.length === 0 ? <p className="text-sm text-white/50">No active hardbans.</p> : <div className="divide-y divide-white/[.06]">
        {data.hardbans.map(h => <div key={h.userId} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
          <div className="min-w-0"><p className="truncate text-sm font-medium">{h.userTag ?? h.userId}</p><p className="truncate text-xs text-white/45">{h.reason} · {ago(h.createdAt)}</p></div>
          <ActionButton danger icon="delete" confirm="Remove this hardban and unban the user?" run={() => act("unhardban", { userId: h.userId })}>Remove</ActionButton>
        </div>)}
      </div>}
    </Card>
  </Page>
}

type SaveFn = (c: unknown) => Promise<string | null>

function Roles({ data, save }: { data: Data; save: SaveFn }) {
  const { invoke, restrictions, ...base } = data.settings
  void invoke; void restrictions
  const s = useDraft(base, v => save(v))
  const set = (p: Partial<typeof base>) => s.set(x => ({ ...x, ...p }))
  const { roles, channels } = data.meta
  return <Form title="Jail and mute" hint="Roles and channel used by the jail, imute and rmute commands. Only roles lowest can assign are available." state={s}>
    <div className="grid gap-5 sm:grid-cols-2">
      <Field label="Jail role"><RoleSelect assignable optional="Not set" roles={roles} value={s.draft.jailRoleId} onChange={jailRoleId => set({ jailRoleId })} /></Field>
      <Field label="Jail channel"><ChannelSelect optional="Not set" channels={channels} value={s.draft.jailChannelId} onChange={jailChannelId => set({ jailChannelId })} /></Field>
      <Field label="Image mute role"><RoleSelect assignable optional="Not set" roles={roles} value={s.draft.imuteRoleId} onChange={imuteRoleId => set({ imuteRoleId })} /></Field>
      <Field label="Reaction mute role"><RoleSelect assignable optional="Not set" roles={roles} value={s.draft.rmuteRoleId} onChange={rmuteRoleId => set({ rmuteRoleId })} /></Field>
    </div>
  </Form>
}

function InvokeEditor({ data, save }: { data: Data; save: SaveFn }) {
  const s = useDraft(data.settings.invoke, v => save({ invoke: v }))
  const set = (action: string, key: "dm" | "channel", value: string) => s.set(x => ({ ...x, [action]: { ...x[action], [key]: value } }))
  return <Form title="Punishment messages (invoke)" hint="Custom text sent to the member (DM) and shown in the channel for each punishment. Leave empty for the default." state={s}>
    <p className="text-xs leading-5 text-white/50">Variables: {data.invokeVariables.join(" ")}</p>
    <div className="space-y-4">
      {data.invokeActions.map(a => <div key={a} className="grid gap-3 rounded-xl border border-white/[.06] p-4 sm:grid-cols-2">
        <p className="text-sm font-medium sm:col-span-2">{a}</p>
        <Field label="DM"><Text area value={s.draft[a]?.dm ?? ""} max={1000} onChange={v => set(a, "dm", v)} /></Field>
        <Field label="Channel"><Text area value={s.draft[a]?.channel ?? ""} max={1000} onChange={v => set(a, "channel", v)} /></Field>
      </div>)}
    </div>
  </Form>
}

function Restrictions({ data, save }: { data: Data; save: SaveFn }) {
  const s = useDraft(data.settings.restrictions, v => save({ restrictions: v }))
  const roles = data.meta.roles
  return <Form title="Restricted commands" hint="A command limited to members with a role. Use the command name (for example ban)." state={s}>
    {s.draft.length === 0 && <p className="text-sm text-white/50">No restrictions.</p>}
    {s.draft.map((r, i) => <div key={i} className="flex flex-wrap items-center gap-3">
      <input className={`${input} w-40 font-mono`} value={r.command} maxLength={40} placeholder="command" onChange={e => s.set(x => x.map((y, j) => (j === i ? { ...y, command: e.target.value.toLowerCase() } : y)))} />
      <div className="min-w-48 flex-1"><RoleSelect roles={roles} value={r.roleId} onChange={roleId => s.set(x => x.map((y, j) => (j === i ? { ...y, roleId: roleId ?? "" } : y)))} /></div>
      <button type="button" className={btn} aria-label="Remove" onClick={() => s.set(x => x.filter((_, j) => j !== i))}><Trash2 size={14} /></button>
    </div>)}
    {s.draft.length < 50 && <button type="button" className={btn} onClick={() => s.set(x => [...x, { command: "", roleId: roles[0]?.id ?? "" }])}><Plus size={14} />Add restriction</button>}
    {s.draft.some(r => r.roleId && !roles.some(x => x.id === r.roleId)) && <Notice tone="warn">A restriction uses a role that no longer exists. Pick another role before saving.</Notice>}
  </Form>
}
