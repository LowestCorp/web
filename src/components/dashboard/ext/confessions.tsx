"use client"

import { useState } from "react"
import { ActionButton, Card, ChannelSelect, Field, Form, IdList, LineList, Loading, MultiPick, Notice, Page, Row, Select, Switch, Text, ago, ids, input, rolePick, useDraft, useSection, type Base } from "./ui"
import { NumberInput, changes } from "./community-shared"
import { useLocale, useMessages } from "@/components/site/locale"
import { communityMessages } from "@/lib/i18n/areas/ext-community"
import { extMessages } from "@/lib/i18n/areas/ext"
import { format } from "@/lib/i18n"

type Settings = {
  enabled: boolean; channelId: string | null; logChannelId: string | null; message: string | null; threads: boolean; cooldown: number; maxLength: number
  roles: string[]; accountAge: number; memberAge: number; allowAttachments: boolean; allowLinks: boolean; allowMentions: boolean; blockedWords: string[]
}
type Data = Base & {
  settings: Settings; attachmentsAvailable: boolean; canBlock: boolean; variables: string[]
  blocks: { members: { userId: string; until: string | null }[]; authors: { number: number; until: string | null }[]; earlier: boolean }
}
type Act = (action: string, body?: unknown) => Promise<string | null>

export function Confessions({ guildId }: { guildId: string }) {
  const { data, error, reload, save, act } = useSection<Data>(guildId, "confessions")
  const t = useMessages(communityMessages)
  if (!data) return <Loading error={error} retry={reload} />
  return <Page title={t("confess.title")} hint={t("confess.hint")}>
    <ConfessForm data={data} save={save} />
    <Blocks data={data} act={act} />
    <ActionButton danger confirm={t("confess.resetConfirm")} run={() => act("reset")}>{t("confess.reset")}</ActionButton>
  </Page>
}

function ConfessForm({ data, save }: { data: Data; save: (c: unknown) => Promise<string | null> }) {
  const t = useMessages(communityMessages)
  const e = useMessages(extMessages)
  const s = useDraft(data.settings, v => save(changes(data.settings, v)))
  const set = (p: Partial<Settings>) => s.set(x => ({ ...x, ...p }))
  const toggle = (key: "enabled" | "threads" | "allowAttachments" | "allowLinks" | "allowMentions", title: string) =>
    <Row title={title}><Switch label={title} checked={s.draft[key]} onChange={on => set({ [key]: on })} /></Row>
  const channels = data.meta.channels
  return <Form state={s}>
    {toggle("enabled", t("confess.enabled"))}
    <Field label={t("confess.channel")}><ChannelSelect channels={channels} optional={t("none")} value={s.draft.channelId} onChange={channelId => set({ channelId })} /></Field>
    <Field label={t("confess.reports")} hint={t("confess.reportsHint")}><ChannelSelect channels={channels} value={s.draft.logChannelId} onChange={logChannelId => set({ logChannelId: logChannelId ?? data.settings.logChannelId })} /></Field>
    {data.settings.enabled && !data.settings.logChannelId && <Notice tone="warn">{t("confess.reportsMissing")}</Notice>}
    <Field label={t("confess.message")} hint={format(t("confess.messageHint"), { variables: data.variables.map(v => `{${v}}`).join(" ") })}>
      <Text area mono max={4000} value={s.draft.message ?? ""} onChange={message => set({ message: message || null })} />
    </Field>
    {toggle("threads", t("confess.threads"))}
    <Field label={t("confess.cooldown")}><NumberInput value={s.draft.cooldown} min={0} max={1440} onChange={cooldown => set({ cooldown })} /></Field>
    <Field label={t("confess.maxLength")}><NumberInput value={s.draft.maxLength} min={50} max={4000} onChange={maxLength => set({ maxLength })} /></Field>
    <Field label={t("confess.roles")} hint={t("confess.rolesHint")}><MultiPick options={rolePick(data.meta)} value={s.draft.roles} max={25} empty={e("noRoles")} onChange={roles => set({ roles })} /></Field>
    <Field label={t("confess.accountAge")}><NumberInput value={s.draft.accountAge} min={0} max={9999} onChange={accountAge => set({ accountAge })} /></Field>
    <Field label={t("confess.memberAge")}><NumberInput value={s.draft.memberAge} min={0} max={9999} onChange={memberAge => set({ memberAge })} /></Field>
    {data.attachmentsAvailable ? toggle("allowAttachments", t("confess.attachments")) : <Notice>{t("confess.noVision")}</Notice>}
    {toggle("allowLinks", t("confess.links"))}
    {toggle("allowMentions", t("confess.mentions"))}
    <Field label={t("confess.words")}><LineList value={s.draft.blockedWords} max={500} itemMax={200} onChange={blockedWords => set({ blockedWords })} /></Field>
  </Form>
}

function Blocks({ data, act }: { data: Data; act: Act }) {
  const t = useMessages(communityMessages)
  const locale = useLocale()
  const [user, setUser] = useState<string[]>([])
  const [number, setNumber] = useState("")
  const [length, setLength] = useState<"forever" | "1d" | "7d" | "30d">("forever")
  const { members, authors, earlier } = data.blocks
  const rows = [
    ...members.map(b => ({ key: b.userId, label: format(t("confess.member"), { id: b.userId }), until: b.until, body: { userId: b.userId } as object })),
    ...authors.map(b => ({ key: `#${b.number}`, label: format(t("confess.author"), { number: b.number }), until: b.until, body: { number: b.number } as object })),
    ...(earlier ? [{ key: "earlier", label: t("confess.earlier"), until: null, body: { earlier: true } as object }] : []),
  ]
  return <Card title={t("confess.blocked")} hint={t("confess.blockedHint")}>
    {!data.canBlock && <Notice tone="warn">{t("confess.noBlockPermission")}</Notice>}
    {rows.length === 0 && <p className="text-sm text-white/50">{t("confess.nobody")}</p>}
    {rows.map(r => <div key={r.key} className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-white/[.025] p-3 text-sm">
      <span className="min-w-0 break-words">{r.label}{r.until && <span className="text-white/45"> · {format(t("confess.until"), { date: ago(r.until, locale) })}</span>}</span>
      {data.canBlock && <ActionButton run={() => act("unblock", r.body)}>{t("confess.unblock")}</ActionButton>}
    </div>)}
    {data.canBlock && <div className="space-y-3">
      <Field label={t("confess.length")}><Select value={length} onChange={setLength} options={[
        { id: "forever", label: t("confess.forever") }, { id: "1d", label: t("confess.day") },
        { id: "7d", label: format(t("confess.days"), { n: 7 }) }, { id: "30d", label: format(t("confess.days"), { n: 30 }) },
      ]} /></Field>
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-48 flex-1"><IdList value={user} max={1} onChange={setUser} /></div>
        <ActionButton icon="add" run={async () => {
          if (!user[0]) return null
          const err = await act("block", { userId: user[0], length }); if (!err) setUser([]); return err
        }}>{t("confess.blockMember")}</ActionButton>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <input className={`${input} min-w-48 flex-1`} inputMode="numeric" value={number} maxLength={9} placeholder={t("confess.number")} onChange={e => setNumber(ids(e.target.value))} />
        <ActionButton icon="add" run={async () => {
          if (!Number(number)) return null
          const err = await act("block", { number: Number(number), length }); if (!err) setNumber(""); return err
        }}>{t("confess.blockAuthor")}</ActionButton>
      </div>
    </div>}
  </Card>
}
