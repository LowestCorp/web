"use client"

import { useState } from "react"
import { Card, ChannelSelect, Field, Form, Loading, Page, RoleSelect, Row, Switch, Text, ActionButton, ago, btn, btnPrimary, useDraft, useSection, type Base } from "./ui"

type Settings = {
  confess: { enabled: boolean; channelId: string | null; logChannelId: string | null }
  suggest: { enabled: boolean; channelId: string | null; dmAuthor: boolean }
  birthday: { enabled: boolean; channelId: string | null; roleId: string | null; message: string; defaultTimezone: string }
}
type Data = Base & {
  settings: Settings
  tags: { name: string; content: string; ownerId: string; uses: number }[]
  reminders: { id: string; userId: string; text: string; dueAt: string; every: number | null; channelId: string | null; dm: boolean }[]
  highlights: { userId: string; keywords: number }[]
}
type SaveFn = (c: unknown) => Promise<string | null>

export function Community({ guildId, suggestions }: { guildId: string; suggestions?: boolean }) {
  const { data, error, reload, save } = useSection<Data>(guildId, "community")
  if (!data) return <Loading error={error} retry={reload} />
  if (suggestions) return <Page title="Suggestions" hint="Manage suggestions for this server.">
    <Suggest data={data} save={save} />
  </Page>
  return <Page title="Confessions and birthdays" hint="Community features members use with commands.">
    <Confess data={data} save={save} />
    <Birthday data={data} save={save} />
  </Page>
}

function Confess({ data, save }: { data: Data; save: SaveFn }) {
  const s = useDraft(data.settings.confess, v => save({ confess: v }))
  const set = (p: Partial<Settings["confess"]>) => s.set(x => ({ ...x, ...p }))
  return <Form title="Confessions" hint="Anonymous messages. The author is never stored in plain text." state={s}>
    <Row title="Enabled"><Switch label="Confessions" checked={s.draft.enabled} onChange={enabled => set({ enabled })} /></Row>
    <div className="grid min-w-0 gap-5">
      <Field label="Confessions channel"><ChannelSelect channels={data.meta.channels} value={s.draft.channelId} onChange={channelId => set({ channelId })} /></Field>
      <Field label="Moderator log channel"><ChannelSelect channels={data.meta.channels} optional="None" value={s.draft.logChannelId} onChange={logChannelId => set({ logChannelId })} /></Field>
    </div>
  </Form>
}

function Suggest({ data, save }: { data: Data; save: SaveFn }) {
  const s = useDraft(data.settings.suggest, v => save({ suggest: v }))
  const set = (p: Partial<Settings["suggest"]>) => s.set(x => ({ ...x, ...p }))
  return <Form title="Suggestions" state={s}>
    <Row title="Enabled"><Switch label="Suggestions" checked={s.draft.enabled} onChange={enabled => set({ enabled })} /></Row>
    <Row title="Message the author" hint="Tell the author in DM when staff decides."><Switch label="Message the author" checked={s.draft.dmAuthor} onChange={dmAuthor => set({ dmAuthor })} /></Row>
    <Field label="Suggestions channel"><ChannelSelect channels={data.meta.channels} value={s.draft.channelId} onChange={channelId => set({ channelId })} /></Field>
  </Form>
}

function Birthday({ data, save }: { data: Data; save: SaveFn }) {
  const s = useDraft(data.settings.birthday, v => save({ birthday: v }))
  const set = (p: Partial<Settings["birthday"]>) => s.set(x => ({ ...x, ...p }))
  return <Form title="Birthdays" hint="Announce birthdays and give a role for the day." state={s}>
    <Row title="Enabled"><Switch label="Birthdays" checked={s.draft.enabled} onChange={enabled => set({ enabled })} /></Row>
    <div className="grid min-w-0 gap-5">
      <Field label="Announcement channel"><ChannelSelect channels={data.meta.channels} value={s.draft.channelId} onChange={channelId => set({ channelId })} /></Field>
      <Field label="Birthday role"><RoleSelect assignable optional="None" roles={data.meta.roles} value={s.draft.roleId} onChange={roleId => set({ roleId })} /></Field>
    </div>
    <Field label="Message" hint="{user} {mention} {server} {age}"><Text area max={1000} value={s.draft.message} onChange={message => set({ message })} /></Field>
    <Field label="Default time zone" hint="For members who haven't set theirs, e.g. Europe/Madrid"><Text mono max={64} value={s.draft.defaultTimezone} onChange={defaultTimezone => set({ defaultTimezone })} /></Field>
  </Form>
}

/** Tags (CRUD), recordatorios y highlights (solo lectura). */
export function CommunityData({ guildId }: { guildId: string }) {
  const { data, error, reload, act } = useSection<Data>(guildId, "community")
  const [name, setName] = useState("")
  const [content, setContent] = useState("")
  const [msg, setMsg] = useState<string | null>(null)
  if (!data) return <Loading error={error} retry={reload} />
  return <Page title="Tags and reminders" hint="Tags can be edited here. Reminders and highlights belong to members, so they are read-only.">
    <Card title={`Tags (${data.tags.length}/200)`} hint="Members use them with the tag command.">
      {data.tags.map(t => <div key={t.name} className="flex items-start justify-between gap-3 rounded-xl border border-white/[.06] p-3">
        <div className="min-w-0"><p className="font-mono text-sm">{t.name} <span className="text-xs text-white/40">· {t.uses} uses</span></p><p className="line-clamp-2 whitespace-pre-wrap break-words text-sm text-white/60">{t.content}</p></div>
        <div className="flex gap-2">
          <button type="button" className={btn} onClick={() => { setName(t.name); setContent(t.content) }}>Edit</button>
          <ActionButton danger icon="delete" confirm={`Delete tag "${t.name}"?`} run={() => act("tagDelete", { name: t.name })}>Delete</ActionButton>
        </div>
      </div>)}
      <div className="space-y-3">
        <Text mono value={name} max={32} onChange={v => setName(v.toLowerCase())} placeholder="name" />
        <Text area value={content} max={2000} onChange={setContent} placeholder="Content" />
        <button type="button" className={btnPrimary} disabled={!name.trim() || !content.trim()} onClick={async () => {
          const err = await act("tagSave", { name, content }); setMsg(err); if (!err) { setName(""); setContent("") }
        }}>Save tag</button>
        {msg && <p className="text-sm text-rose-300">{msg}</p>}
      </div>
    </Card>
    <Card title={`Reminders (${data.reminders.length})`}>
      {data.reminders.length === 0 ? <p className="text-sm text-white/50">No pending reminders.</p> : data.reminders.map(r => <div key={r.id} className="rounded-xl border border-white/[.06] p-3 text-sm">
        <p className="line-clamp-2 break-words">{r.text}</p>
        <p className="mt-1 text-xs text-white/45">{ago(r.dueAt)}{r.every ? ` · repeats every ${Math.round(r.every / 60000)} min` : ""} · user {r.userId}</p>
      </div>)}
    </Card>
    <Card title={`Highlights (${data.highlights.length} members)`} hint="Members keep their keywords private; only how many they track is shown.">
      {data.highlights.length === 0 ? <p className="text-sm text-white/50">Nobody uses highlights here.</p> : <ul className="space-y-1 text-sm text-white/70">
        {data.highlights.map(h => <li key={h.userId}><span className="font-mono">{h.userId}</span> · {h.keywords} keywords</li>)}
      </ul>}
    </Card>
  </Page>
}
