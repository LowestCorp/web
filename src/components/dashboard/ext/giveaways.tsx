"use client"

import { useState } from "react"
import { ActionButton, Card, ChannelSelect, Field, Form, IdList, Loading, MultiPick, Num, Page, RoleSelect,
  Row, Select, Switch, Text, ago, btn, nameOf, rolePick, useDraft, useSection, type Base } from "./ui"
import { useLocale, useMessages } from "@/components/site/locale"
import { extMessages } from "@/lib/i18n/areas/ext"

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
  const [tab, setTab] = useState<"Active" | "Ended" | "Settings" | "Presets">("Active")
  const t = useMessages(extMessages)
  const locale = useLocale()
  if (!data) return <Loading error={error} retry={reload} />
  const items = data.items.filter(g => !!g.ended === (tab === "Ended"))
  return <Page title={t("gw.title")} hint={t("gw.hint")}>
    <div className="flex flex-wrap gap-2">{(["Active", "Ended", "Settings", "Presets"] as const).map(label =>
      <button key={label} className={`rounded-full px-4 py-2 text-sm ${tab === label ? "bg-white text-black" : "bg-white/5"}`} onClick={() => setTab(label)}>{t(`gw.tab.${label}`)}</button>)}</div>
    {tab === "Settings" ? <Config data={data} save={save} /> : tab === "Presets" ? <Presets data={data} act={act} /> : <>
      {tab === "Active" && <Create data={data} act={act} />}
      <Card title={t(`gw.card.${tab}`, { n: items.length })} hint={t("gw.cardHint")}>
        <button className={btn} onClick={reload}>{t("gw.refresh")}</button>
        {!items.length && <p className="text-sm text-white/50">{t("gw.empty")}</p>}
        {items.map(g => <div className="space-y-2 border-t border-white/10 py-4" key={g.messageId}>
          <a className="break-words font-medium hover:underline" href={`https://discord.com/channels/${guildId}/${g.channelId}/${g.messageId}`} target="_blank" rel="noreferrer">{g.prize}</a>
          <p className="text-sm text-white/60">#{nameOf(data.meta.all, g.channelId)} · {t("gw.entries", { n: g.entries })} · {t(g.cancelled ? "gw.cancelled" : g.ended ? "gw.ended" : g.paused ? "gw.paused" : "gw.ends")} {ago(g.endedAt ?? g.endTime, locale)}</p>
          <p className="break-words text-sm">{t("gw.winnersList", { list: g.ended ? g.winners?.map(id => nameOf(data.users, id)).join(", ") || t("none") : g.winnersCount })}</p>
          <div className="flex gap-2">{(g.cancelled ? ["Delete"] as const : g.ended ? ["Reroll", "Delete"] as const : ["End", "Cancel"] as const).map(label =>
            <ActionButton key={label} danger={label === "Delete" || label === "Cancel"} confirm={t(`gw.confirm.${label}`)} run={() => act(label.toLowerCase(), { messageId: g.messageId })}>{t(`gw.action.${label}`)}</ActionButton>)}</div>
        </div>)}
      </Card>
    </>}
  </Page>
}

function Create({ data, act }: { data: Data; act: Act }) {
  const t = useMessages(extMessages)
  const [channelId, channel] = useState(data.settings.channelId)
  const [minutes, duration] = useState(data.settings.minutes)
  const [winners, count] = useState(data.settings.winnersCount)
  const [prize, reward] = useState("")
  const [preset, choose] = useState("")
  return <Card title={t("gw.start.title")}>
    <Field label={t("channel")}><ChannelSelect value={channelId} channels={data.meta.channels} onChange={channel} /></Field>
    <Field label={t("gw.preset")}><Select value={preset} onChange={choose} options={[{ id: "", label: t("none") }, ...Object.keys(data.presets).map(id => ({ id, label: id }))]} /></Field>
    <Field label={t("gw.prize")}><Text value={prize} max={256} placeholder={String(data.presets[preset]?.prize ?? "")} onChange={reward} /></Field>
    <Row title={t("gw.duration")}><Num min={1} max={34560} value={minutes} onChange={duration} /></Row>
    <Row title={t("gw.winners")}><Num min={1} max={20} value={winners} onChange={count} /></Row>
    <ActionButton icon="add" run={async () => {
      const issue = await act("create", { channelId, minutes, winners, prize, preset })
      if (!issue) reward("")
      return issue
    }}>{t("gw.start")}</ActionButton>
  </Card>
}

function Config({ data, save }: { data: Data; save: Save }) {
  const t = useMessages(extMessages)
  const s = useDraft(data.settings, v => save(Object.fromEntries(Object.entries(v).filter(([k, value]) =>
    JSON.stringify(value) !== JSON.stringify(data.settings[k as keyof Settings])))))
  const b = useDraft(data.blacklist, blacklist => save({ blacklist }))
  const d = s.draft
  const set = (p: Partial<Settings>) => s.set(x => ({ ...x, ...p }))
  return <>
    <Form title={t("gw.defaults")} state={s}>
      <Field label={t("gw.channel")}><ChannelSelect value={d.channelId} channels={data.meta.channels} optional={t("gw.currentChannel")} onChange={channelId => set({ channelId })} /></Field>
      <Field label={t("gw.manager")}><RoleSelect value={d.manager} roles={data.meta.roles} optional={t("gw.manageOnly")} onChange={manager => set({ manager })} /></Field>
      <Row title={t("gw.dmWinners")} hint={t("gw.dmWinnersHint")}><Switch checked={d.dm} label={t("gw.dmWinners")} onChange={dm => set({ dm })} /></Row>
      <Row title={t("gw.dmHost")}><Switch checked={d.dmHost} label={t("gw.dmHost")} onChange={dmHost => set({ dmHost })} /></Row>
      <Row title={t("gw.duration")}><Num min={1} max={34560} value={d.minutes} onChange={minutes => set({ minutes })} /></Row>
      <Row title={t("gw.winners")}><Num min={1} max={20} value={d.winnersCount} onChange={winnersCount => set({ winnersCount })} /></Row>
      <Row title={t("gw.claim")} hint={t("gw.claimHint")}><Num min={0} max={2073600} value={d.claim / 1000} onChange={n => set({ claim: n * 1000 })} /></Row>
      <Field label={t("gw.buttonEmoji")} hint={t("gw.buttonEmojiHint")}><Text max={80} value={d.emoji} onChange={emoji => set({ emoji })} /></Field>
      <Field label={t("gw.template")} hint="{giveaway.prize}, {giveaway.entries}, {giveaway.end}"><Text area max={600} value={d.template} onChange={template => set({ template })} /></Field>
      <Field label={t("gw.announcement")}><Text area max={600} value={d.announcement} onChange={announcement => set({ announcement })} /></Field>
      <Field label={t("gw.allowedRoles")} hint={t("gw.allowedRolesHint")}><MultiPick options={rolePick(data.meta)} value={d.whitelistRoles} max={50} empty={t("noRolesBare")} onChange={whitelistRoles => set({ whitelistRoles })} /></Field>
      <Field label={t("gw.allowedUsers")}><IdList options={data.users} value={d.whitelistUsers} max={100} onChange={whitelistUsers => set({ whitelistUsers })} /></Field>
      {(["bonus", "limits"] as const).map(k => <Field key={k} label={t(k === "bonus" ? "gw.bonus" : "gw.limits")}>
        <MultiPick options={rolePick(data.meta)} max={k === "bonus" ? 10 : 250} empty={t("noRolesBare")} value={Object.keys(d[k])}
          onChange={ids => set({ [k]: Object.fromEntries(ids.map(id => [id, d[k][id] ?? (k === "bonus" ? 2 : 1)])) })} />
        {Object.entries(d[k]).map(([id, n]) => <Row key={id} title={nameOf(data.meta.roles, id)}><Num min={1} max={100} value={n} onChange={v => set({ [k]: { ...d[k], [id]: v } })} /></Row>)}
      </Field>)}
    </Form>
    <Form title={t("gw.blacklist")} hint={t("gw.blacklistHint")} state={b}>
      <Field label={t("roles")}><MultiPick value={b.draft.roles} options={rolePick(data.meta)} max={50} empty={t("noRolesBare")} onChange={roles => b.set(x => ({ ...x, roles }))} /></Field>
      <Field label={t("users")}><IdList options={data.users} value={b.draft.users} max={100} onChange={users => b.set(x => ({ ...x, users }))} /></Field>
    </Form>
  </>
}

function Presets({ data, act }: { data: Data; act: Act }) {
  const t = useMessages(extMessages)
  const [fields, set] = useState<Record<string, string>>({})
  return <Card title={t("gw.presets")} hint={t("gw.presetsHint")}>
    {Object.entries(data.presets).map(([name, p]) => <Row key={name} title={name}>
      <button className={btn} onClick={() => set({ name, ...Object.fromEntries(Object.entries(p).map(([k, v]) => [k, k === "color" ? `#${Number(v).toString(16).padStart(6, "0")}` : String(v)])) })}>{t("edit")}</button>
      <ActionButton danger confirm={t("gw.presetConfirm")} run={() => act("preset", { name, remove: true })}>{t("delete")}</ActionButton>
    </Row>)}
    {Object.entries({ name: 32, prize: 256, description: 600, color: 7, button: 80, emoji: 80, image: 500, thumbnail: 500 }).map(([key, max]) =>
      <Field key={key} label={t(`gw.field.${key as "name" | "prize" | "description" | "color" | "button" | "emoji" | "image" | "thumbnail"}`)}><Text max={max} area={key === "description"} value={fields[key] ?? ""} onChange={v => set(x => ({ ...x, [key]: v }))} /></Field>)}
    <ActionButton run={async () => { const issue = await act("preset", fields); if (!issue) set({}); return issue }}>{t("gw.presetSave")}</ActionButton>
  </Card>
}
