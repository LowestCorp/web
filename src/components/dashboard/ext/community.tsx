"use client"

import { useState } from "react"
import { Card, ChannelSelect, Field, Form, Loading, Page, RoleSelect, Row, Switch, Text, ActionButton, ago, btn, btnPrimary, useDraft, useSection, useErrorText, type Base } from "./ui"
import { useLocale, useMessages } from "@/components/site/locale"
import { extMessages } from "@/lib/i18n/areas/ext"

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
  const t = useMessages(extMessages)
  if (!data) return <Loading error={error} retry={reload} />
  if (suggestions) return <Page title={t("suggest.title")} hint={t("suggest.pageHint")}>
    <Suggest data={data} save={save} />
  </Page>
  return <Page title={t("community.title")} hint={t("community.hint")}>
    <Confess data={data} save={save} />
    <Birthday data={data} save={save} />
  </Page>
}

function Confess({ data, save }: { data: Data; save: SaveFn }) {
  const t = useMessages(extMessages)
  const s = useDraft(data.settings.confess, v => save({ confess: v }))
  const set = (p: Partial<Settings["confess"]>) => s.set(x => ({ ...x, ...p }))
  return <Form title={t("confess.title")} hint={t("confess.hint")} state={s}>
    <Row title={t("enabled")}><Switch label={t("confess.title")} checked={s.draft.enabled} onChange={enabled => set({ enabled })} /></Row>
    <div className="grid min-w-0 gap-5">
      <Field label={t("confess.channel")}><ChannelSelect channels={data.meta.channels} value={s.draft.channelId} onChange={channelId => set({ channelId })} /></Field>
      <Field label={t("confess.log")}><ChannelSelect channels={data.meta.channels} optional={t("none")} value={s.draft.logChannelId} onChange={logChannelId => set({ logChannelId })} /></Field>
    </div>
  </Form>
}

function Suggest({ data, save }: { data: Data; save: SaveFn }) {
  const t = useMessages(extMessages)
  const s = useDraft(data.settings.suggest, v => save({ suggest: v }))
  const set = (p: Partial<Settings["suggest"]>) => s.set(x => ({ ...x, ...p }))
  return <Form title={t("suggest.title")} state={s}>
    <Row title={t("enabled")}><Switch label={t("suggest.title")} checked={s.draft.enabled} onChange={enabled => set({ enabled })} /></Row>
    <Row title={t("suggest.dm")} hint={t("suggest.dmHint")}><Switch label={t("suggest.dm")} checked={s.draft.dmAuthor} onChange={dmAuthor => set({ dmAuthor })} /></Row>
    <Field label={t("suggest.channel")}><ChannelSelect channels={data.meta.channels} value={s.draft.channelId} onChange={channelId => set({ channelId })} /></Field>
  </Form>
}

function Birthday({ data, save }: { data: Data; save: SaveFn }) {
  const t = useMessages(extMessages)
  const s = useDraft(data.settings.birthday, v => save({ birthday: v }))
  const set = (p: Partial<Settings["birthday"]>) => s.set(x => ({ ...x, ...p }))
  return <Form title={t("birthday.title")} hint={t("birthday.hint")} state={s}>
    <Row title={t("enabled")}><Switch label={t("birthday.title")} checked={s.draft.enabled} onChange={enabled => set({ enabled })} /></Row>
    <div className="grid min-w-0 gap-5">
      <Field label={t("birthday.channel")}><ChannelSelect channels={data.meta.channels} value={s.draft.channelId} onChange={channelId => set({ channelId })} /></Field>
      <Field label={t("birthday.role")}><RoleSelect assignable optional={t("none")} roles={data.meta.roles} value={s.draft.roleId} onChange={roleId => set({ roleId })} /></Field>
    </div>
    <Field label={t("message")} hint="{user} {mention} {server} {age}"><Text area max={1000} value={s.draft.message} onChange={message => set({ message })} /></Field>
    <Field label={t("birthday.tz")} hint={t("birthday.tzHint")}><Text mono max={64} value={s.draft.defaultTimezone} onChange={defaultTimezone => set({ defaultTimezone })} /></Field>
  </Form>
}

/** Tags (CRUD), recordatorios y highlights (solo lectura). */
export function CommunityData({ guildId }: { guildId: string }) {
  const { data, error, reload, act } = useSection<Data>(guildId, "community")
  const [name, setName] = useState("")
  const [content, setContent] = useState("")
  const [msg, setMsg] = useState<string | null>(null)
  const t = useMessages(extMessages)
  const locale = useLocale()
  const errorText = useErrorText()
  if (!data) return <Loading error={error} retry={reload} />
  return <Page title={t("tags.title")} hint={t("tags.hint")}>
    <Card title={t("tags.card", { n: data.tags.length })} hint={t("tags.cardHint")}>
      {data.tags.map(tag => <div key={tag.name} className="flex items-start justify-between gap-3 rounded-xl border border-white/[.06] p-3">
        <div className="min-w-0"><p className="font-mono text-sm">{tag.name} <span className="text-xs text-white/40">{t("tags.uses", { n: tag.uses })}</span></p><p className="line-clamp-2 whitespace-pre-wrap break-words text-sm text-white/60">{tag.content}</p></div>
        <div className="flex gap-2">
          <button type="button" className={btn} onClick={() => { setName(tag.name); setContent(tag.content) }}>{t("edit")}</button>
          <ActionButton danger icon="delete" confirm={t("tags.confirm", { name: tag.name })} run={() => act("tagDelete", { name: tag.name })}>{t("delete")}</ActionButton>
        </div>
      </div>)}
      <div className="space-y-3">
        <Text mono value={name} max={32} onChange={v => setName(v.toLowerCase())} placeholder={t("namePlaceholder")} />
        <Text area value={content} max={2000} onChange={setContent} placeholder={t("content")} />
        <button type="button" className={btnPrimary} disabled={!name.trim() || !content.trim()} onClick={async () => {
          const err = await act("tagSave", { name, content }); setMsg(err); if (!err) { setName(""); setContent("") }
        }}>{t("tags.save")}</button>
        {msg && <p className="text-sm text-rose-300">{errorText(msg)}</p>}
      </div>
    </Card>
    <Card title={t("reminders.card", { n: data.reminders.length })}>
      {data.reminders.length === 0 ? <p className="text-sm text-white/50">{t("reminders.empty")}</p> : data.reminders.map(r => <div key={r.id} className="rounded-xl border border-white/[.06] p-3 text-sm">
        <p className="line-clamp-2 break-words">{r.text}</p>
        <p className="mt-1 text-xs text-white/45">{ago(r.dueAt, locale)}{r.every ? t("reminders.repeats", { n: Math.round(r.every / 60000) }) : ""}{t("reminders.user", { id: r.userId })}</p>
      </div>)}
    </Card>
    <Card title={t("highlights.card", { n: data.highlights.length })} hint={t("highlights.hint")}>
      {data.highlights.length === 0 ? <p className="text-sm text-white/50">{t("highlights.empty")}</p> : <ul className="space-y-1 text-sm text-white/70">
        {data.highlights.map(h => <li key={h.userId}><span className="font-mono">{h.userId}</span> {t("highlights.keywords", { n: h.keywords })}</li>)}
      </ul>}
    </Card>
  </Page>
}
