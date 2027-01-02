"use client"

import { useState } from "react"
import {
  ActionButton, Card, ChannelSelect, Field, Form, IdList, Loading, MultiPick, Page, Row, Select, Switch, Text,
  chanPick, rolePick, useDraft, useSection, type Base,
} from "./ui"
import { useMessages } from "@/components/site/locale"
import { extMessages } from "@/lib/i18n/areas/ext"
import { extSystemsMessages } from "@/lib/i18n/areas/ext-systems"

type Group = { id: string; name: string; channelId: string; enabled: boolean; forum: boolean; events: string[]; messages: Record<string, string>; colors: Record<string, string> }
type Category = { name: string; events: { key: string; label: string; variables: string[] }[] }
type Channel = { id: string; name: string; forum: boolean }
type Data = Base & {
  groups: Group[]; categories: Category[]; destinations: Channel[]; ignorable: Channel[]; maxGroups: number
  ignore: { bots: boolean; roles: string[]; users: string[]; channels: string[] }
}
type Act = (action: string, body?: unknown) => Promise<string | null>

export function Logs({ guildId }: { guildId: string }) {
  const { data, error, reload, save, act } = useSection<Data>(guildId, "logs")
  const t = useMessages(extSystemsMessages)
  if (!data) return <Loading error={error} retry={reload} />
  return <Page title={t("logs.title")} hint={t("logs.hint")}>
    <Card title={t("logs.groups", { n: data.groups.length, max: data.maxGroups })}>
      {data.groups.length === 0 && <p className="text-sm text-white/50">{t("logs.empty")}</p>}
      {data.groups.map(g => <details key={g.id} className="rounded-2xl border border-line bg-white/[.025] p-4">
        <summary className="cursor-pointer text-sm font-medium">{g.name} · # {data.destinations.find(c => c.id === g.channelId)?.name ?? g.channelId} · {t("logs.count", { n: g.events.length })}</summary>
        <div className="mt-4 space-y-4">
          <GroupForm group={g} data={data} act={act} />
          <Messages group={g} data={data} act={act} />
          <ActionButton danger icon="delete" confirm={t("logs.removeConfirm", { name: g.name })} run={() => act("groupRemove", { id: g.id })}>{t("logs.remove")}</ActionButton>
        </div>
      </details>)}
    </Card>
    {data.groups.length < data.maxGroups && <NewGroup data={data} act={act} />}
    <Ignored data={data} save={save} />
  </Page>
}

const channelOptions = (data: Data, forum: string) => data.destinations.map(c => ({ id: c.id, name: c.forum ? `${c.name} (${forum})` : c.name }))

function NewGroup({ data, act }: { data: Data; act: Act }) {
  const t = useMessages(extSystemsMessages)
  const [channelId, setChannel] = useState<string | null>(null)
  const [all, setAll] = useState(true)
  return <Card title={t("logs.new")}>
    <Field label={t("logs.channel")}><ChannelSelect channels={channelOptions(data, t("logs.forum"))} value={channelId} onChange={setChannel} /></Field>
    <Row title={t("logs.allEvents")}><Switch label={t("logs.allEvents")} checked={all} onChange={setAll} /></Row>
    {channelId && <ActionButton icon="add" run={async () => {
      const err = await act("groupSave", { channelId, events: all ? data.categories.flatMap(c => c.events.map(e => e.key)) : [] })
      if (!err) setChannel(null)
      return err
    }}>{t("add")}</ActionButton>}
  </Card>
}

function GroupForm({ group, data, act }: { group: Group; data: Data; act: Act }) {
  const t = useMessages(extSystemsMessages)
  const tc = useMessages(extMessages)
  const s = useDraft({ name: group.name, channelId: group.channelId, enabled: group.enabled, events: group.events },
    v => act("groupSave", { id: group.id, ...v }))
  const options = channelOptions(data, t("logs.forum")).filter(c => data.destinations.find(x => x.id === c.id)?.forum === group.forum)
  const toggle = (keys: string[], on: boolean) => s.set(x => ({ ...x, events: on ? [...new Set([...x.events, ...keys])] : x.events.filter(e => !keys.includes(e)) }))
  return <Form state={s}>
    <Row title={tc("enabled")}><Switch label={tc("enabled")} checked={s.draft.enabled} onChange={enabled => s.set(x => ({ ...x, enabled }))} /></Row>
    <Field label={t("logs.name")}><Text max={80} value={s.draft.name} onChange={name => s.set(x => ({ ...x, name }))} /></Field>
    <Field label={t("logs.channel")}><ChannelSelect channels={options} value={s.draft.channelId} onChange={channelId => channelId && s.set(x => ({ ...x, channelId }))} /></Field>
    <p className="text-sm font-medium">{t("logs.events")}</p>
    {data.categories.map(c => {
      const keys = c.events.map(e => e.key)
      const count = keys.filter(k => s.draft.events.includes(k)).length
      return <details key={c.name} className="rounded-lg border border-white/[.06] p-3">
        <summary className="cursor-pointer text-sm">{c.name} ({count}/{keys.length})</summary>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" checked={count === keys.length} onChange={e => toggle(keys, e.target.checked)} />{c.name}</label>
          {c.events.map(e => <label key={e.key} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={s.draft.events.includes(e.key)} onChange={x => toggle([e.key], x.target.checked)} />{e.label}</label>)}
        </div>
      </details>
    })}
  </Form>
}

function Messages({ group, data, act }: { group: Group; data: Data; act: Act }) {
  const t = useMessages(extSystemsMessages)
  const events = data.categories.flatMap(c => c.events)
  const [event, setEvent] = useState(group.events[0] ?? events[0].key)
  return <details className="rounded-lg border border-white/[.06] p-3">
    <summary className="cursor-pointer text-sm">{t("logs.messages")}</summary>
    <div className="mt-3 space-y-3">
      <Field label={t("logs.event")}><Select value={event} onChange={setEvent} options={events.map(e => ({ id: e.key, label: group.messages[e.key] || group.colors[e.key] ? `${e.label} *` : e.label }))} /></Field>
      <MessageForm key={event} group={group} event={event} act={act} />
      <p className="text-xs text-white/50">{t("logs.variables")}: {events.find(e => e.key === event)?.variables.map(v => `{${v}}`).join(" ")}</p>
    </div>
  </details>
}

function MessageForm({ group, event, act }: { group: Group; event: string; act: Act }) {
  const t = useMessages(extSystemsMessages)
  const s = useDraft({ message: group.messages[event] ?? "", color: group.colors[event] ?? "" }, v => act("messageSave", { id: group.id, event, ...v }))
  return <Form state={s} hint={t("logs.messageHint")} title={t("logs.message")}>
    <Text area max={4000} value={s.draft.message} onChange={message => s.set(x => ({ ...x, message }))} />
    <Field label={t("logs.color")}><Text max={7} mono value={s.draft.color} placeholder="#5865F2" onChange={color => s.set(x => ({ ...x, color }))} /></Field>
  </Form>
}

function Ignored({ data, save }: { data: Data; save: (changes: unknown) => Promise<string | null> }) {
  const t = useMessages(extSystemsMessages)
  const tc = useMessages(extMessages)
  const s = useDraft(data.ignore, ignore => save({ ignore }))
  return <Form title={t("logs.ignore")} state={s}>
    <Row title={t("logs.ignoreBots")}><Switch label={t("logs.ignoreBots")} checked={s.draft.bots} onChange={bots => s.set(x => ({ ...x, bots }))} /></Row>
    <Field label={t("logs.roles")}><MultiPick options={rolePick(data.meta)} value={s.draft.roles} max={100} empty={tc("noRoles")} onChange={roles => s.set(x => ({ ...x, roles }))} /></Field>
    <Field label={t("logs.channels")}><MultiPick channels options={chanPick(data.ignorable)} value={s.draft.channels} max={200} empty={tc("noChannels")} onChange={channels => s.set(x => ({ ...x, channels }))} /></Field>
    <Field label={t("logs.members")}><IdList value={s.draft.users} max={200} onChange={users => s.set(x => ({ ...x, users }))} /></Field>
  </Form>
}
