"use client"

import { useState } from "react"
import { ActionButton, Card, Field, Loading, MultiPick, Notice, Num, Page, Row, Switch, Text, btn, chanPick, rolePick, useSection, type Base } from "./ui"
import { useMessages } from "@/components/site/locale"
import { extMessages } from "@/lib/i18n/areas/ext"
import { extSystemsMessages } from "@/lib/i18n/areas/ext-systems"

type Item = {
  trigger: string; response: string; strict: boolean; reply: boolean; deleteTrigger: boolean; ignoreCommandCheck: boolean
  selfDestruct: number; cooldown: number; cooldownMessage: string; ticketForms: string[]
  addRoles: string[]; removeRoles: string[]; allowedRoles: string[]; channels: string[]
}
type Data = Base & {
  items: Item[]; limit: number; canManageRoles: boolean
  ticketForms: { key: string; name: string; panel: string }[]
  destinations: { id: string; name: string }[]
}
const empty: Item = {
  trigger: "", response: "", strict: false, reply: false, deleteTrigger: false, ignoreCommandCheck: false,
  selfDestruct: 0, cooldown: 0, cooldownMessage: "", ticketForms: [], addRoles: [], removeRoles: [], allowedRoles: [], channels: [],
}
const PAGE = 25

export function Autoresponder({ guildId }: { guildId: string }) {
  const { data, error, reload, save, act } = useSection<Data>(guildId, "autoresponder")
  const [item, set] = useState(empty)
  const [search, setSearch] = useState("")
  const [shown, setShown] = useState(PAGE)
  const t = useMessages(extSystemsMessages)
  const tc = useMessages(extMessages)
  if (!data) return <Loading error={error} retry={reload} />
  const matches = data.items.filter(i => i.trigger.includes(search.trim().toLowerCase()))
  const editing = data.items.some(i => i.trigger === item.trigger.trim().toLowerCase())
  const update = (p: Partial<Item>) => set(x => ({ ...x, ...p }))
  const toggle = (key: "strict" | "reply" | "deleteTrigger" | "ignoreCommandCheck", label: string) =>
    <Row title={label}><Switch label={label} checked={item[key]} onChange={v => update({ [key]: v })} /></Row>
  return <Page title={t("ar.title")} hint={t("ar.hint")}>
    <Card title={t("ar.card", { n: data.items.length, max: data.limit })}>
      {data.items.length === 0 && <p className="text-sm text-white/50">{t("ar.empty")}</p>}
      {data.items.length > PAGE && <Text value={search} max={100} onChange={v => { setSearch(v); setShown(PAGE) }} placeholder={t("ar.search")} />}
      {matches.slice(0, shown).map(i => <Row key={i.trigger} title={i.trigger} hint={i.response.slice(0, 100)}>
        <div className="flex gap-2">
          <button type="button" className={btn} onClick={() => set({ ...empty, ...i })}>{t("ar.edit")}</button>
          <ActionButton danger icon="delete" confirm={t("ar.deleteConfirm", { name: i.trigger })} run={() => act("remove", { trigger: i.trigger })}>{t("ar.delete")}</ActionButton>
        </div>
      </Row>)}
      {matches.length > shown && <button type="button" className={btn} onClick={() => setShown(n => n + PAGE)}>{t("ar.more")}</button>}
      {data.items.length > 0 && <ActionButton danger icon="delete" confirm={t("ar.removeAllConfirm")} run={() => act("removeAll", { confirmed: true })}>{t("ar.removeAll")}</ActionButton>}
    </Card>
    <Card title={editing ? t("ar.editing") : t("ar.new")}>
      <Field label={t("ar.trigger")}><Text max={100} value={item.trigger} onChange={trigger => update({ trigger })} /></Field>
      <Field label={t("ar.response")}><Text max={4000} area value={item.response} onChange={response => update({ response })} /></Field>
      {toggle("strict", t("ar.strict"))}
      {toggle("reply", t("ar.reply"))}
      {toggle("deleteTrigger", t("ar.deleteTrigger"))}
      {toggle("ignoreCommandCheck", t("ar.ignoreCommand"))}
      <Field label={t("ar.selfDestruct")}><Num wide value={item.selfDestruct} min={0} max={60} onChange={selfDestruct => update({ selfDestruct })} /></Field>
      <Field label={t("ar.cooldown")}><Num wide value={item.cooldown} min={0} max={86400} onChange={cooldown => update({ cooldown })} /></Field>
      <Field label={t("ar.cooldownMessage")}><Text max={4000} area value={item.cooldownMessage} onChange={cooldownMessage => update({ cooldownMessage })} /></Field>
      <Field label={t("ar.ticketForms")}><MultiPick options={data.ticketForms.map(f => ({ id: f.key, name: `${f.panel}: ${f.name}` }))} value={item.ticketForms} max={25} empty={t("ar.noForms")} onChange={ticketForms => update({ ticketForms })} /></Field>
      {!data.canManageRoles && <Notice>{t("ar.needRoles")}</Notice>}
      {data.canManageRoles && <>
        <Field label={t("ar.addRoles")}><MultiPick options={rolePick(data.meta, true)} value={item.addRoles} max={10} empty={tc("noRoles")} onChange={addRoles => update({ addRoles })} /></Field>
        <Field label={t("ar.removeRoles")}><MultiPick options={rolePick(data.meta, true)} value={item.removeRoles} max={10} empty={tc("noRoles")} onChange={removeRoles => update({ removeRoles })} /></Field>
      </>}
      <Field label={t("ar.allowedRoles")}><MultiPick options={rolePick(data.meta)} value={item.allowedRoles} max={25} empty={tc("noRoles")} onChange={allowedRoles => update({ allowedRoles })} /></Field>
      <Field label={t("ar.channels")}><MultiPick channels options={chanPick(data.destinations)} value={item.channels} max={25} empty={tc("noChannels")} onChange={channels => update({ channels })} /></Field>
      <div className="flex flex-wrap gap-3">
        {item.trigger.trim().length >= 2 && item.response.trim() && <ActionButton run={async () => {
          const { addRoles, removeRoles, ...rest } = item
          const issue = await save(data.canManageRoles ? { ...rest, addRoles, removeRoles } : rest)
          if (!issue) set(empty)
          return issue
        }}>{t("save")}</ActionButton>}
        <button type="button" className={btn} onClick={() => set(empty)}>{t("ar.clear")}</button>
      </div>
    </Card>
  </Page>
}
