"use client"

import { useState } from "react"
import { ActionButton, Card, ChannelSelect, Field, Form, IdList, Loading, MultiPick, Num, Page, RoleSelect,
  Row, Select, Switch, Text, ago, btn, nameOf, rolePick, useDraft, useSection, type Base } from "./ui"
import { useLocale, useMessages } from "@/components/site/locale"
import { extMessages } from "@/lib/i18n/areas/ext"

type Settings = {
  channelId: string | null; manager: string | null; dm: boolean; dmHost: boolean; claim: number
  minutes: number; winnersCount: number; entry: "reaction" | "button"; emoji: string; template: string; announcement: string
  whitelistRoles: string[]; whitelistUsers: string[]; bonus: Record<string, number>; limits: Record<string, number>
}
type Data = Base & {
  users: { id: string; name: string }[]
  settings: Settings; blacklist: { users: string[]; roles: string[] }
  presets: Record<string, Fields>
  items: { messageId: string; channelId: string; prize: string; entries: number; winners?: string[]; winnersCount: number
    paused: boolean; ended: boolean; cancelled: boolean; endTime: number; endedAt?: number; hostId?: string; edit?: Fields }[]
}
type Fields = Record<string, unknown>

// Campos comunes de un sorteo y de una plantilla (los mismos que `giveaways menu`).
const TEXTS = { prize: 256, description: 600, duration: 32, color: 7, image: 500, thumbnail: 500 } as const
const SCRIPTS = ["message", "endMessage", "winMessage"] as const
const NUMBERS = { winners: 20, minLevel: 500, maxLevel: 500, accountDays: 3650, serverDays: 3650 } as const
const LISTS = ["roles", "awardRoles"] as const

/** Valores guardados -> texto para el formulario. */
function toForm(fields: Fields): Fields {
  const out: Fields = {}
  for (const key of Object.keys(TEXTS)) out[key] = key === "color" ? (fields.color == null ? "" : `#${Number(fields.color).toString(16).padStart(6, "0")}`) : String(fields[key] ?? "")
  for (const key of SCRIPTS) out[key] = String(fields[key] ?? "")
  for (const key of Object.keys(NUMBERS)) out[key] = Number(fields[key] ?? 0)
  for (const key of LISTS) out[key] = (fields[key] as string[] | undefined) ?? []
  out.hideWinners = Boolean(fields.hideWinners)
  return out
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
          <div className="flex gap-2">{(g.cancelled ? ["Delete"] as const : g.ended ? ["Reroll", "Delete"] as const : [g.paused ? "Resume" : "Pause", "End", "Cancel"] as const).map(label =>
            <ActionButton key={label} danger={label === "Delete" || label === "Cancel"} confirm={label === "Pause" || label === "Resume" ? undefined : t(`gw.confirm.${label}`)} run={() => act(label.toLowerCase(), { messageId: g.messageId })}>{t(`gw.action.${label}`)}</ActionButton>)}</div>
          {!g.ended && g.edit && <Edit data={data} act={act} messageId={g.messageId} fields={g.edit} hostId={g.hostId} />}
        </div>)}
      </Card>
    </>}
  </Page>
}

function Create({ data, act }: { data: Data; act: Act }) {
  const t = useMessages(extMessages)
  const [channelId, channel] = useState(data.settings.channelId)
  const [duration, setDuration] = useState(`${data.settings.minutes}m`)
  const [winners, count] = useState(data.settings.winnersCount)
  const [prize, reward] = useState("")
  const [preset, choose] = useState("")
  const [entry, setEntry] = useState<"" | "reaction" | "button">("")
  return <Card title={t("gw.start.title")}>
    <Field label={t("channel")}><ChannelSelect value={channelId} channels={data.meta.channels} onChange={channel} /></Field>
    <Field label={t("gw.preset")}><Select value={preset} onChange={choose} options={[{ id: "", label: t("none") }, ...Object.keys(data.presets).map(id => ({ id, label: id }))]} /></Field>
    <Field label={t("gw.prize")}><Text value={prize} max={256} placeholder={String(data.presets[preset]?.prize ?? "")} onChange={reward} /></Field>
    <Field label={t("gw.length")} hint={t("gw.lengthHint")}><Text max={32} value={duration} placeholder={String(data.presets[preset]?.duration ?? "24h")} onChange={setDuration} /></Field>
    <Row title={t("gw.winners")}><Num min={1} max={20} value={winners} onChange={count} /></Row>
    <Field label={t("gw.entry")}><Select value={entry} onChange={setEntry} options={[{ id: "", label: t("default") }, { id: "reaction", label: t("gw.reaction") }, { id: "button", label: t("gw.button") }]} /></Field>
    <ActionButton icon="add" run={async () => {
      const issue = await act("create", { channelId, duration, winners, prize, preset, entry })
      if (!issue) reward("")
      return issue
    }}>{t("gw.start")}</ActionButton>
  </Card>
}

function FieldsEditor({ data, value, set, running }: { data: Data; value: Fields; set: (p: Fields) => void; running?: boolean }) {
  const t = useMessages(extMessages)
  return <>
    {(Object.keys(TEXTS) as (keyof typeof TEXTS)[]).map(key =>
      <Field key={key} label={key === "duration" ? t(running ? "gw.newLength" : "gw.length") : t(`gw.field.${key}`)} hint={key === "duration" ? t("gw.lengthHint") : undefined}>
        <Text max={TEXTS[key]} area={key === "description"} value={String(value[key] ?? "")} onChange={v => set({ [key]: v })} />
      </Field>)}
    {(Object.keys(NUMBERS) as (keyof typeof NUMBERS)[]).map(key =>
      <Row key={key} title={t(`gw.field.${key}`)}><Num min={key === "winners" ? 1 : 0} max={NUMBERS[key]} value={Number(value[key] ?? (key === "winners" ? 1 : 0))} onChange={v => set({ [key]: v })} /></Row>)}
    <Row title={t("gw.hideWinners")}><Switch label={t("gw.hideWinners")} checked={Boolean(value.hideWinners)} onChange={hideWinners => set({ hideWinners })} /></Row>
    {LISTS.map(key => <Field key={key} label={t(`gw.field.${key}`)}><MultiPick options={rolePick(data.meta, key === "awardRoles")} value={(value[key] as string[] | undefined) ?? []} max={10} empty={t("noRolesBare")} onChange={v => set({ [key]: v })} /></Field>)}
    {SCRIPTS.map(key => <Field key={key} label={t(`gw.field.${key}`)} hint={key === "message" ? t("gw.scriptHint") : undefined}>
      <Text area mono max={4000} value={String(value[key] ?? "")} onChange={v => set({ [key]: v })} />
    </Field>)}
  </>
}

function Edit({ data, act, messageId, fields, hostId }: { data: Data; act: Act; messageId: string; fields: Fields; hostId?: string }) {
  const t = useMessages(extMessages)
  // La duración es "tiempo desde ahora": empieza vacía.
  const source: Fields = { ...toForm(fields), duration: "", hostId: hostId ?? "" }
  const s = useDraft(source, v => act("edit", { messageId, ...Object.fromEntries(Object.entries(v).filter(([k, value]) => JSON.stringify(value) !== JSON.stringify(source[k]))) }))
  const [open, setOpen] = useState(false)
  return <details onToggle={e => setOpen(e.currentTarget.open)}>
    <summary className="cursor-pointer text-sm text-brand-200">{t("edit")}</summary>
    {open && <div className="mt-3"><Form state={s}>
      <FieldsEditor running data={data} value={s.draft} set={p => s.set(d => ({ ...d, ...p }))} />
      <Field label={t("gw.host")}><IdList max={1} options={data.users} value={s.draft.hostId ? [String(s.draft.hostId)] : []} onChange={ids => s.set(d => ({ ...d, hostId: ids[0] ?? hostId ?? "" }))} /></Field>
    </Form></div>}
  </details>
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
      <Field label={t("gw.entry")}><Select value={d.entry} onChange={entry => set({ entry })} options={[{ id: "reaction", label: t("gw.reaction") }, { id: "button", label: t("gw.button") }]} /></Field>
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
  const [fields, set] = useState<Fields>({})
  const merge = (p: Fields) => set(x => ({ ...x, ...p }))
  const edit = (name: string, p: Fields) => set({ ...toForm(p), name, button: p.button ?? "", emoji: p.emoji ?? "", entry: p.entry ?? "", enabled: p.enabled !== false })
  return <Card title={t("gw.presets")} hint={t("gw.presetsHint")}>
    {Object.entries(data.presets).map(([name, p]) => <Row key={name} title={name}>
      <button className={btn} onClick={() => edit(name, p)}>{t("edit")}</button>
      <ActionButton danger confirm={t("gw.presetConfirm")} run={() => act("preset", { name, remove: true })}>{t("delete")}</ActionButton>
    </Row>)}
    {(["name", "button", "emoji"] as const).map(key =>
      <Field key={key} label={t(`gw.field.${key}`)}><Text max={key === "name" ? 32 : 80} value={String(fields[key] ?? "")} onChange={v => merge({ [key]: v })} /></Field>)}
    <Field label={t("gw.entry")}><Select value={String(fields.entry ?? "")} onChange={entry => merge({ entry })} options={[{ id: "", label: t("default") }, { id: "reaction", label: t("gw.reaction") }, { id: "button", label: t("gw.button") }]} /></Field>
    <Row title={t("enabled")}><Switch label={t("enabled")} checked={fields.enabled !== false} onChange={enabled => merge({ enabled })} /></Row>
    <FieldsEditor data={data} value={fields} set={merge} />
    <ActionButton run={async () => { const issue = await act("preset", fields); if (!issue) set({}); return issue }}>{t("gw.presetSave")}</ActionButton>
  </Card>
}
