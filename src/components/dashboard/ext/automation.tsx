"use client"

import { useState } from "react"
import { ActionButton, Card, ChannelSelect, Field, Form, Loading, MultiPick, Notice, Num, Page, Row, Select, Switch, Text, chanPick, nameOf, rolePick, useDraft, useSection, dateLocale, type Base } from "./ui"
import { useLocale, useMessages } from "@/components/site/locale"
import { extMessages, type ExtKey } from "@/lib/i18n/areas/ext"

type Data = Base & {
  textChannels: { id: string; name: string }[]
  voiceChannels: { id: string; name: string }[]
  emojis: { id: string; name: string }[]
  settings: {
    bump: { channelId: string | null; autoclean: boolean; message: string; thankyou: string }
    board: { channelId: string | null; emoji: string; threshold: number; selfstar: boolean; attachments: boolean; timestamp: boolean; jumpurl: boolean; ignored: string[] }
    stickyRoles: string[]
  }
  nextBump: string | null
  timers: { channelId: string; text: string; minutes: number; activity: boolean }[]
  counters: { channelId: string; template: string }[]
  triggers: { word: string; emoji: string; label: string }[]
  canStick: boolean
  intents: { members: boolean; messageContent: boolean }
}
type Api = { data: Data; save: (changes: unknown) => Promise<string | null>; act: (action: string, body: unknown) => Promise<string | null> }

export type AutomationView = "bump" | "clownboard" | "counters" | "timers" | "triggers" | "sticky-roles"

const PAGES: Record<AutomationView, { title: ExtKey; hint: ExtKey; View: (props: Api) => React.ReactNode }> = {
  bump: { title: "bump.title", hint: "bump.hint", View: Bump },
  clownboard: { title: "clown.title", hint: "clown.hint", View: Board },
  counters: { title: "counters.title", hint: "counters.hint", View: Counters },
  timers: { title: "timers.title", hint: "timers.hint", View: Timers },
  triggers: { title: "triggers.title", hint: "triggers.hint", View: Triggers },
  "sticky-roles": { title: "sticky.title", hint: "sticky.hint", View: StickyRoles },
}

export function Automation({ guildId, view }: { guildId: string; view: AutomationView }) {
  const { data, error, reload, save, act } = useSection<Data>(guildId, "automation")
  const t = useMessages(extMessages)
  if (!data) return <Loading error={error} retry={reload} />
  const { title, hint, View } = PAGES[view]
  return <Page title={t(title)} hint={t(hint)}><View data={data} save={save} act={act} /></Page>
}

function Bump({ data, save }: Api) {
  const t = useMessages(extMessages)
  const locale = useLocale()
  const s = useDraft(data.settings.bump, bump => save({ bump }))
  const set = (patch: Partial<Data["settings"]["bump"]>) => s.set(d => ({ ...d, ...patch }))
  return <Form title={t("bump.form")} hint={t("bump.formHint")} state={s}>
    <Field label={t("channel")} hint={t("bump.channelHint")}><ChannelSelect value={s.draft.channelId} onChange={channelId => set({ channelId })} channels={data.textChannels} optional={t("off")} /></Field>
    {s.draft.channelId && <button type="button" className="text-sm text-rose-300" onClick={() => set({ channelId: null })}>{t("turnOff")}</button>}
    <Field label={t("bump.message")}><Text area max={1000} value={s.draft.message} onChange={message => set({ message })} /></Field>
    <Field label={t("bump.thankyou")}><Text area max={1000} value={s.draft.thankyou} onChange={thankyou => set({ thankyou })} /></Field>
    <Row title={t("bump.autoclean")} hint={t("bump.autocleanHint")}><Switch label={t("bump.autoclean")} checked={s.draft.autoclean} onChange={autoclean => set({ autoclean })} /></Row>
    {data.nextBump && <p className="text-xs text-white/50">{t("bump.next", { date: new Date(data.nextBump).toLocaleString(dateLocale(locale)) })}</p>}
  </Form>
}

const BOARD_FLAGS = [
  ["selfstar", "board.selfstar"], ["attachments", "board.attachments"],
  ["timestamp", "board.timestamp"], ["jumpurl", "board.jumpurl"],
] as const

function Board({ data, save }: Api) {
  const t = useMessages(extMessages)
  const s = useDraft(data.settings.board, board => save({ board }))
  const set = (patch: Partial<Data["settings"]["board"]>) => s.set(d => ({ ...d, ...patch }))
  const custom = data.emojis.find(e => e.id === s.draft.emoji)
  return <Form title={t("board.form")} hint={t("board.formHint")} state={s}>
    <Field label={t("board.channel")}><ChannelSelect value={s.draft.channelId} onChange={channelId => set({ channelId })} channels={data.textChannels} optional={t("off")} /></Field>
    {s.draft.channelId && <button type="button" className="text-sm text-rose-300" onClick={() => set({ channelId: null })}>{t("turnOff")}</button>}
    <Field label={t("emoji")} hint={custom ? t("board.serverEmoji", { name: custom.name }) : t("board.emojiHint")}><Text max={100} value={s.draft.emoji} onChange={emoji => set({ emoji })} /></Field>
    <Field label={t("board.votes")}><Num value={s.draft.threshold} min={1} max={100} onChange={threshold => set({ threshold })} /></Field>
    {BOARD_FLAGS.map(([key, label]) => <Row key={key} title={t(label)}><Switch label={t(label)} checked={s.draft[key]} onChange={v => set({ [key]: v })} /></Row>)}
    <Field label={t("board.ignored")}><MultiPick channels options={chanPick(data.textChannels)} value={s.draft.ignored} max={100} empty={t("noChannels")} onChange={ignored => set({ ignored })} /></Field>
  </Form>
}

function Counters({ data, act }: Api) {
  const t = useMessages(extMessages)
  const [channelId, setChannelId] = useState<string | null>(null)
  const [template, setTemplate] = useState("Members: {members}")
  return <Card title={t("counters.card", { n: data.counters.length })} hint={t("counters.vars")}>
    {!data.counters.length && <p className="text-sm text-white/45">{t("counters.empty")}</p>}
    {data.counters.map(c => <Row key={c.channelId} title={nameOf(data.meta.voice, c.channelId)} hint={c.template}>
      <ActionButton danger icon="delete" confirm={t("counters.confirm")} run={() => act("counterRemove", { channelId: c.channelId })}>{t("remove")}</ActionButton>
    </Row>)}
    <Field label={t("voiceChannel")}><ChannelSelect prefix="🔊 " value={channelId} onChange={setChannelId} channels={data.voiceChannels} /></Field>
    <Field label={t("counters.template")}><Text max={100} value={template} onChange={setTemplate} /></Field>
    <ActionButton icon="add" run={async () => {
      if (!channelId || !template.trim()) return t("counters.need")
      return act("counterSave", { channelId, template })
    }}>{t("counters.save")}</ActionButton>
  </Card>
}

function Timers({ data, act }: Api) {
  const t = useMessages(extMessages)
  const [channelId, setChannelId] = useState<string | null>(null)
  const [message, setMessage] = useState("")
  const [minutes, setMinutes] = useState(60)
  const [activity, setActivity] = useState(false)
  return <Card title={t("timers.card", { n: data.timers.length })} hint={t("timers.cardHint")}>
    {!data.timers.length && <p className="text-sm text-white/45">{t("timers.empty")}</p>}
    {data.timers.map(timer => <Row key={timer.channelId} title={t("timers.every", { channel: nameOf(data.meta.all, timer.channelId), min: timer.minutes }) + (timer.activity ? t("timers.afterChat") : "")} hint={timer.text.slice(0, 120)}>
      <span className="flex shrink-0 gap-2">
        <button type="button" className="text-sm text-brand-200" onClick={() => { setChannelId(timer.channelId); setMessage(timer.text); setMinutes(timer.minutes); setActivity(timer.activity) }}>{t("edit")}</button>
        <ActionButton danger icon="delete" confirm={t("timers.confirm")} run={() => act("timerRemove", { channelId: timer.channelId })}>{t("remove")}</ActionButton>
      </span>
    </Row>)}
    <Field label={t("channel")}><ChannelSelect value={channelId} onChange={setChannelId} channels={data.textChannels} /></Field>
    <Field label={t("message")}><Text area max={1000} value={message} onChange={setMessage} /></Field>
    <Field label={t("timers.interval")} hint={t("timers.intervalHint")}><Num wide value={minutes} min={5} max={43200} onChange={setMinutes} /></Field>
    <Row title={t("timers.activity")} hint={t("timers.activityHint")}><Switch label={t("timers.activity")} checked={activity} onChange={setActivity} /></Row>
    <ActionButton icon="add" run={async () => {
      if (!channelId || !message.trim()) return t("timers.need")
      const issue = await act("timerSave", { channelId, text: message, minutes, activity })
      if (!issue) setMessage("")
      return issue
    }}>{t("timers.save")}</ActionButton>
  </Card>
}

function Triggers({ data, act }: Api) {
  const t = useMessages(extMessages)
  const [word, setWord] = useState("")
  const [emoji, setEmoji] = useState("")
  const [custom, setCustom] = useState("")
  return <Card title={t("triggers.card", { n: data.triggers.length })} hint={t("triggers.cardHint")}>
    {!data.intents.messageContent && <Notice tone="warn">{t("triggers.intent")}</Notice>}
    {!data.triggers.length && <p className="text-sm text-white/45">{t("triggers.empty")}</p>}
    {data.triggers.map(trigger => <Row key={trigger.word} title={trigger.word} hint={trigger.label}>
      <ActionButton danger icon="delete" run={() => act("triggerRemove", { word: trigger.word })}>{t("remove")}</ActionButton>
    </Row>)}
    <Field label={t("triggers.word")}><Text max={40} value={word} onChange={setWord} /></Field>
    {data.emojis.length > 0 && <Field label={t("triggers.serverEmoji")}><Select value={custom} onChange={setCustom} options={[{ id: "", label: t("triggers.typeBelow") }, ...data.emojis.map(e => ({ id: e.id, label: `:${e.name}:` }))]} /></Field>}
    {!custom && <Field label={t("emoji")}><Text max={100} value={emoji} onChange={setEmoji} placeholder="👋" /></Field>}
    <ActionButton icon="add" run={async () => {
      const value = custom || emoji.trim()
      if (word.trim().length < 2 || !value) return t("triggers.need")
      const issue = await act("triggerSave", { word, emoji: value })
      if (!issue) setWord("")
      return issue
    }}>{t("triggers.save")}</ActionButton>
  </Card>
}

function StickyRoles({ data, save }: Api) {
  const t = useMessages(extMessages)
  const s = useDraft(data.settings.stickyRoles, stickyRoles => save({ stickyRoles }))
  return <Form title={t("sticky.form")} hint={t("sticky.formHint")} state={s}>
    {!data.intents.members && <Notice tone="warn">{t("sticky.intent")}</Notice>}
    {!data.canStick && <Notice tone="warn">{t("sticky.perm")}</Notice>}
    <Field label={t("sticky.roles", { n: s.draft.length })}><MultiPick options={rolePick(data.meta, true)} value={s.draft} max={15} empty={t("noRoles")} onChange={v => s.set(v)} /></Field>
  </Form>
}
