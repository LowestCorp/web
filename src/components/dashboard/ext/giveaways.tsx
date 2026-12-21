"use client"

import { useState } from "react"
import { ActionButton, Card, ChannelSelect, Field, Form, IdList, Loading, MultiPick, Num, Page, RoleSelect,
  Row, Select, Switch, Text, ago, btn, nameOf, rolePick, useDraft, useSection, type Base } from "./ui"

type Settings = {
  channelId: string | null; manager: string | null; dm: boolean; dmHost: boolean; claim: number
  minutes: number; winnersCount: number; emoji: string; template: string; announcement: string
  whitelistRoles: string[]; whitelistUsers: string[]; bonus: Record<string, number>; limits: Record<string, number>
}
type Data = Base & {
  users: { id: string; name: string }[]
  settings: Settings; blacklist: { users: string[]; roles: string[] }
  presets: Record<string, Record<string, string | number>>
  items: { messageId: string; channelId: string; prize: string; entries: number; winners?: string[]; winnersCount: number
    paused: boolean; ended: boolean; cancelled: boolean; endTime: number; endedAt?: number }[]
}
type Act = (name: string, body: unknown) => Promise<string | null>
type Save = (body: unknown) => Promise<string | null>

export function Giveaways({ guildId }: { guildId: string }) {
  const { data, error, reload, act, save } = useSection<Data>(guildId, "giveaways")
  const [tab, setTab] = useState("Active")
  if (!data) return <Loading error={error} retry={reload} />
  const items = data.items.filter(g => !!g.ended === (tab === "Ended"))
  return <Page title="Giveaways" hint="Manage draws, prizes and entry rules for this server.">
    <div className="flex flex-wrap gap-2">{["Active", "Ended", "Settings", "Presets"].map(label =>
      <button key={label} className={`rounded-full px-4 py-2 text-sm ${tab === label ? "bg-white text-black" : "bg-white/5"}`} onClick={() => setTab(label)}>{label}</button>)}</div>
    {tab === "Settings" ? <Config data={data} save={save} /> : tab === "Presets" ? <Presets data={data} act={act} /> : <>
      {tab === "Active" && <Create data={data} act={act} />}
      <Card title={`${tab} giveaways (${items.length})`} hint="Showing up to 110 recent draws across visible channels.">
        <button className={btn} onClick={reload}>Refresh</button>
        {!items.length && <p className="text-sm text-white/50">No giveaways here.</p>}
        {items.map(g => <div className="space-y-2 border-t border-white/10 py-4" key={g.messageId}>
          <a className="break-words font-medium hover:underline" href={`https://discord.com/channels/${guildId}/${g.channelId}/${g.messageId}`} target="_blank" rel="noreferrer">{g.prize}</a>
          <p className="text-sm text-white/60">#{nameOf(data.meta.all, g.channelId)} · {g.entries} entries · {g.cancelled ? "Cancelled" : g.ended ? "Ended" : g.paused ? "Paused" : "Ends"} {ago(g.endedAt ?? g.endTime)}</p>
          <p className="break-words text-sm">Winners: {g.ended ? g.winners?.map(id => nameOf(data.users, id)).join(", ") || "None" : g.winnersCount}</p>
          <div className="flex gap-2">{(g.cancelled ? ["Delete"] : g.ended ? ["Reroll", "Delete"] : ["End", "Cancel"]).map(label =>
            <ActionButton key={label} danger={label === "Delete" || label === "Cancel"} confirm={`${label} this giveaway${label === "Delete" ? " and its Discord post permanently" : ""}?`} run={() => act(label.toLowerCase(), { messageId: g.messageId })}>{label}</ActionButton>)}</div>
        </div>)}
      </Card>
    </>}
  </Page>
}

function Create({ data, act }: { data: Data; act: Act }) {
  const [channelId, channel] = useState(data.settings.channelId)
  const [minutes, duration] = useState(data.settings.minutes)
  const [winners, count] = useState(data.settings.winnersCount)
  const [prize, reward] = useState("")
  const [preset, choose] = useState("")
  return <Card title="Start a giveaway">
    <Field label="Channel"><ChannelSelect value={channelId} channels={data.meta.channels} onChange={channel} /></Field>
    <Field label="Preset"><Select value={preset} onChange={choose} options={[{ id: "", label: "None" }, ...Object.keys(data.presets).map(id => ({ id, label: id }))]} /></Field>
    <Field label="Prize"><Text value={prize} max={256} placeholder={String(data.presets[preset]?.prize ?? "")} onChange={reward} /></Field>
    <Row title="Duration (minutes)"><Num min={1} max={34560} value={minutes} onChange={duration} /></Row>
    <Row title="Winners"><Num min={1} max={20} value={winners} onChange={count} /></Row>
    <ActionButton icon="add" run={async () => {
      const issue = await act("create", { channelId, minutes, winners, prize, preset })
      if (!issue) reward("")
      return issue
    }}>Start giveaway</ActionButton>
  </Card>
}

function Config({ data, save }: { data: Data; save: Save }) {
  const s = useDraft(data.settings, v => save(Object.fromEntries(Object.entries(v).filter(([k, value]) =>
    JSON.stringify(value) !== JSON.stringify(data.settings[k as keyof Settings])))))
  const b = useDraft(data.blacklist, blacklist => save({ blacklist }))
  const d = s.draft
  const set = (p: Partial<Settings>) => s.set(x => ({ ...x, ...p }))
  return <>
    <Form title="Server defaults" state={s}>
      <Field label="Giveaway channel"><ChannelSelect value={d.channelId} channels={data.meta.channels} optional="Current channel" onChange={channelId => set({ channelId })} /></Field>
      <Field label="Manager role"><RoleSelect value={d.manager} roles={data.meta.roles} optional="Manage Server only" onChange={manager => set({ manager })} /></Field>
      <Row title="DM winners" hint="Off by default. Applies to new giveaways."><Switch checked={d.dm} label="DM winners" onChange={dm => set({ dm })} /></Row>
      <Row title="DM host"><Switch checked={d.dmHost} label="DM host" onChange={dmHost => set({ dmHost })} /></Row>
      <Row title="Duration (minutes)"><Num min={1} max={34560} value={d.minutes} onChange={minutes => set({ minutes })} /></Row>
      <Row title="Winners"><Num min={1} max={20} value={d.winnersCount} onChange={winnersCount => set({ winnersCount })} /></Row>
      <Row title="Claim time (seconds)" hint="Set to 0 to disable."><Num min={0} max={2073600} value={d.claim / 1000} onChange={n => set({ claim: n * 1000 })} /></Row>
      <Field label="Entry button emoji" hint="Leave blank to use 🎉 reactions."><Text max={80} value={d.emoji} onChange={emoji => set({ emoji })} /></Field>
      <Field label="Custom message" hint="{giveaway.prize}, {giveaway.entries}, {giveaway.end}"><Text area max={600} value={d.template} onChange={template => set({ template })} /></Field>
      <Field label="Winner announcement"><Text area max={600} value={d.announcement} onChange={announcement => set({ announcement })} /></Field>
      <Field label="Allowed roles" hint="Leave both allowlists empty to allow everyone."><MultiPick options={rolePick(data.meta)} value={d.whitelistRoles} max={50} empty="No roles" onChange={whitelistRoles => set({ whitelistRoles })} /></Field>
      <Field label="Allowed users"><IdList options={data.users} value={d.whitelistUsers} max={100} onChange={whitelistUsers => set({ whitelistUsers })} /></Field>
      {(["bonus", "limits"] as const).map(k => <Field key={k} label={k === "bonus" ? "Entry multipliers for new giveaways" : "Maximum entries by role"}>
        <MultiPick options={rolePick(data.meta)} max={k === "bonus" ? 10 : 250} empty="No roles" value={Object.keys(d[k])}
          onChange={ids => set({ [k]: Object.fromEntries(ids.map(id => [id, d[k][id] ?? (k === "bonus" ? 2 : 1)])) })} />
        {Object.entries(d[k]).map(([id, n]) => <Row key={id} title={nameOf(data.meta.roles, id)}><Num min={1} max={100} value={n} onChange={v => set({ [k]: { ...d[k], [id]: v } })} /></Row>)}
      </Field>)}
    </Form>
    <Form title="Blacklist" hint="Blocked users and roles take precedence over the allowlist." state={b}>
      <Field label="Roles"><MultiPick value={b.draft.roles} options={rolePick(data.meta)} max={50} empty="No roles" onChange={roles => b.set(x => ({ ...x, roles }))} /></Field>
      <Field label="Users"><IdList options={data.users} value={b.draft.users} max={100} onChange={users => b.set(x => ({ ...x, users }))} /></Field>
    </Form>
  </>
}

function Presets({ data, act }: { data: Data; act: Act }) {
  const [fields, set] = useState<Record<string, string>>({})
  return <Card title="Presets" hint="Save up to 25 reusable prizes and styles. Saving an existing name replaces it.">
    {Object.entries(data.presets).map(([name, p]) => <Row key={name} title={name}>
      <button className={btn} onClick={() => set({ name, ...Object.fromEntries(Object.entries(p).map(([k, v]) => [k, k === "color" ? `#${Number(v).toString(16).padStart(6, "0")}` : String(v)])) })}>Edit</button>
      <ActionButton danger confirm="Delete this preset?" run={() => act("preset", { name, remove: true })}>Delete</ActionButton>
    </Row>)}
    {Object.entries({ name: 32, prize: 256, description: 600, color: 7, button: 80, emoji: 80, image: 500, thumbnail: 500 }).map(([key, max]) =>
      <Field key={key} label={key[0].toUpperCase() + key.slice(1)}><Text max={max} area={key === "description"} value={fields[key] ?? ""} onChange={v => set(x => ({ ...x, [key]: v }))} /></Field>)}
    <ActionButton run={async () => { const issue = await act("preset", fields); if (!issue) set({}); return issue }}>Save preset</ActionButton>
  </Card>
}
