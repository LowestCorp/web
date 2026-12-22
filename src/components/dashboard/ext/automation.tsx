"use client"

import { useState } from "react"
import { ActionButton, Card, ChannelSelect, Field, Form, Loading, MultiPick, Notice, Num, Page, Row, Select, Switch, Text, chanPick, nameOf, rolePick, useDraft, useSection, type Base } from "./ui"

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

const PAGES: Record<AutomationView, { title: string; hint: string; View: (props: Api) => React.ReactNode }> = {
  bump: { title: "Bump Reminder", hint: "Remind members to bump again two hours after a successful DISBOARD bump.", View: Bump },
  clownboard: { title: "Clownboard", hint: "Collect messages that reach a reaction threshold.", View: Board },
  counters: { title: "Counters", hint: "Show live server counts in voice channel names.", View: Counters },
  timers: { title: "Timers", hint: "Post a message in a channel on a schedule.", View: Timers },
  triggers: { title: "Reaction Triggers", hint: "React automatically when a word is said.", View: Triggers },
  "sticky-roles": { title: "Sticky Roles", hint: "Roles members get back when they leave and rejoin.", View: StickyRoles },
}

export function Automation({ guildId, view }: { guildId: string; view: AutomationView }) {
  const { data, error, reload, save, act } = useSection<Data>(guildId, "automation")
  if (!data) return <Loading error={error} retry={reload} />
  const { title, hint, View } = PAGES[view]
  return <Page title={title} hint={hint}><View data={data} save={save} act={act} /></Page>
}

function Bump({ data, save }: Api) {
  const s = useDraft(data.settings.bump, bump => save({ bump }))
  const set = (patch: Partial<Data["settings"]["bump"]>) => s.set(d => ({ ...d, ...patch }))
  return <Form title="Reminder" hint="Clear the channel to turn reminders off." state={s}>
    <Field label="Channel" hint="Where /bump is used and the reminder is sent"><ChannelSelect value={s.draft.channelId} onChange={channelId => set({ channelId })} channels={data.textChannels} optional="Off" /></Field>
    {s.draft.channelId && <button type="button" className="text-sm text-rose-300" onClick={() => set({ channelId: null })}>Turn off</button>}
    <Field label="Reminder message"><Text area max={1000} value={s.draft.message} onChange={message => set({ message })} /></Field>
    <Field label="Thank-you message"><Text area max={1000} value={s.draft.thankyou} onChange={thankyou => set({ thankyou })} /></Field>
    <Row title="Auto clean" hint="Delete the last reminder after a bump."><Switch label="Auto clean" checked={s.draft.autoclean} onChange={autoclean => set({ autoclean })} /></Row>
    {data.nextBump && <p className="text-xs text-white/50">Next reminder: {new Date(data.nextBump).toLocaleString("en-US")}</p>}
  </Form>
}

const BOARD_FLAGS = [
  ["selfstar", "Count the author's reaction"], ["attachments", "Include image links"],
  ["timestamp", "Show the original time"], ["jumpurl", "Include a message link"],
] as const

function Board({ data, save }: Api) {
  const s = useDraft(data.settings.board, board => save({ board }))
  const set = (patch: Partial<Data["settings"]["board"]>) => s.set(d => ({ ...d, ...patch }))
  const custom = data.emojis.find(e => e.id === s.draft.emoji)
  return <Form title="Board" hint="Clear the channel and save to disable and reset the board." state={s}>
    <Field label="Board channel"><ChannelSelect value={s.draft.channelId} onChange={channelId => set({ channelId })} channels={data.textChannels} optional="Off" /></Field>
    {s.draft.channelId && <button type="button" className="text-sm text-rose-300" onClick={() => set({ channelId: null })}>Turn off</button>}
    <Field label="Emoji" hint={custom ? `Server emoji :${custom.name}:` : "One emoji, or <:name:id> for a server emoji"}><Text max={100} value={s.draft.emoji} onChange={emoji => set({ emoji })} /></Field>
    <Field label="Votes needed"><Num value={s.draft.threshold} min={1} max={100} onChange={threshold => set({ threshold })} /></Field>
    {BOARD_FLAGS.map(([key, label]) => <Row key={key} title={label}><Switch label={label} checked={s.draft[key]} onChange={v => set({ [key]: v })} /></Row>)}
    <Field label="Ignored channels"><MultiPick channels options={chanPick(data.textChannels)} value={s.draft.ignored} max={100} empty="No channels." onChange={ignored => set({ ignored })} /></Field>
  </Form>
}

function Counters({ data, act }: Api) {
  const [channelId, setChannelId] = useState<string | null>(null)
  const [template, setTemplate] = useState("Members: {members}")
  return <Card title={`Counters (${data.counters.length}/20)`} hint="Variables: {members}, {boosts}, {roles}, {channels}, {voice}. Names update every 10 minutes.">
    {!data.counters.length && <p className="text-sm text-white/45">No counters yet.</p>}
    {data.counters.map(c => <Row key={c.channelId} title={nameOf(data.meta.voice, c.channelId)} hint={c.template}>
      <ActionButton danger icon="delete" confirm="Stop updating this channel?" run={() => act("counterRemove", { channelId: c.channelId })}>Remove</ActionButton>
    </Row>)}
    <Field label="Voice channel"><ChannelSelect prefix="🔊 " value={channelId} onChange={setChannelId} channels={data.voiceChannels} /></Field>
    <Field label="Name template"><Text max={100} value={template} onChange={setTemplate} /></Field>
    <ActionButton icon="add" run={async () => {
      if (!channelId || !template.trim()) return "Pick a voice channel and enter a template."
      return act("counterSave", { channelId, template })
    }}>Save counter</ActionButton>
  </Card>
}

function Timers({ data, act }: Api) {
  const [channelId, setChannelId] = useState<string | null>(null)
  const [message, setMessage] = useState("")
  const [minutes, setMinutes] = useState(60)
  const [activity, setActivity] = useState(false)
  return <Card title={`Timers (${data.timers.length}/20)`} hint="One timer per channel. Messages never ping anyone.">
    {!data.timers.length && <p className="text-sm text-white/45">No timers yet.</p>}
    {data.timers.map(t => <Row key={t.channelId} title={`# ${nameOf(data.meta.all, t.channelId)} · every ${t.minutes} min${t.activity ? " · after new chat" : ""}`} hint={t.text.slice(0, 120)}>
      <span className="flex shrink-0 gap-2">
        <button type="button" className="text-sm text-brand-200" onClick={() => { setChannelId(t.channelId); setMessage(t.text); setMinutes(t.minutes); setActivity(t.activity) }}>Edit</button>
        <ActionButton danger icon="delete" confirm="Stop this timer?" run={() => act("timerRemove", { channelId: t.channelId })}>Remove</ActionButton>
      </span>
    </Row>)}
    <Field label="Channel"><ChannelSelect value={channelId} onChange={setChannelId} channels={data.textChannels} /></Field>
    <Field label="Message"><Text area max={1000} value={message} onChange={setMessage} /></Field>
    <Field label="Interval (minutes)" hint="5 minutes to 30 days"><Num wide value={minutes} min={5} max={43200} onChange={setMinutes} /></Field>
    <Row title="Require new chat" hint="Only send if someone talked since the last one."><Switch label="Require new chat" checked={activity} onChange={setActivity} /></Row>
    <ActionButton icon="add" run={async () => {
      if (!channelId || !message.trim()) return "Pick a channel and enter a message."
      const issue = await act("timerSave", { channelId, text: message, minutes, activity })
      if (!issue) setMessage("")
      return issue
    }}>Save timer</ActionButton>
  </Card>
}

function Triggers({ data, act }: Api) {
  const [word, setWord] = useState("")
  const [emoji, setEmoji] = useState("")
  const [custom, setCustom] = useState("")
  return <Card title={`Triggers (${data.triggers.length}/20)`} hint="Up to 3 reactions per message.">
    {!data.intents.messageContent && <Notice tone="warn">lowest is not reading message content right now, so triggers won&apos;t react.</Notice>}
    {!data.triggers.length && <p className="text-sm text-white/45">No triggers yet.</p>}
    {data.triggers.map(t => <Row key={t.word} title={t.word} hint={t.label}>
      <ActionButton danger icon="delete" run={() => act("triggerRemove", { word: t.word })}>Remove</ActionButton>
    </Row>)}
    <Field label="Word or phrase"><Text max={40} value={word} onChange={setWord} /></Field>
    {data.emojis.length > 0 && <Field label="Server emoji"><Select value={custom} onChange={setCustom} options={[{ id: "", label: "Type one below" }, ...data.emojis.map(e => ({ id: e.id, label: `:${e.name}:` }))]} /></Field>}
    {!custom && <Field label="Emoji"><Text max={100} value={emoji} onChange={setEmoji} placeholder="👋" /></Field>}
    <ActionButton icon="add" run={async () => {
      const value = custom || emoji.trim()
      if (word.trim().length < 2 || !value) return "Enter a word (2+ characters) and an emoji."
      const issue = await act("triggerSave", { word, emoji: value })
      if (!issue) setWord("")
      return issue
    }}>Save trigger</ActionButton>
  </Card>
}

function StickyRoles({ data, save }: Api) {
  const s = useDraft(data.settings.stickyRoles, stickyRoles => save({ stickyRoles }))
  return <Form title="Sticky roles" hint="Saved for 90 days after a member leaves." state={s}>
    {!data.intents.members && <Notice tone="warn">lowest is not receiving member events right now, so roles won&apos;t be restored.</Notice>}
    {!data.canStick && <Notice tone="warn">You need the Manage Roles permission to change sticky roles.</Notice>}
    <Field label={`Roles (${s.draft.length}/15)`}><MultiPick options={rolePick(data.meta, true)} value={s.draft} max={15} empty="No roles." onChange={v => s.set(v)} /></Field>
  </Form>
}
