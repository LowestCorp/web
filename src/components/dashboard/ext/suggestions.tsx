"use client"

import { ChannelSelect, Field, Form, IdList, Loading, MultiPick, Notice, Page, Row, Switch, Text, rolePick, useDraft, useSection, type Base } from "./ui"
import { changes } from "./community-shared"
import { useMessages } from "@/components/site/locale"
import { communityMessages } from "@/lib/i18n/areas/ext-community"
import { extMessages } from "@/lib/i18n/areas/ext"

type Settings = {
  enabled: boolean; channelId: string | null; reviewEnabled: boolean; reviewChannelId: string | null; upvote: string; downvote: string
  threads: boolean; dmAuthor: boolean; ignoredUsers: string[]; ignoredRoles: string[]
}
type Data = Base & { settings: Settings; destinations: { id: string; name: string }[]; canEdit: boolean }

export function Suggestions({ guildId }: { guildId: string }) {
  const { data, error, reload, save } = useSection<Data>(guildId, "suggestions")
  const t = useMessages(communityMessages)
  if (!data) return <Loading error={error} retry={reload} />
  return <Page title={t("suggest.title")} hint={t("suggest.hint")}>
    {data.canEdit ? <SuggestForm data={data} save={save} /> : <Notice tone="warn">{t("suggest.noPermission")}</Notice>}
  </Page>
}

function SuggestForm({ data, save }: { data: Data; save: (c: unknown) => Promise<string | null> }) {
  const t = useMessages(communityMessages)
  const e = useMessages(extMessages)
  const s = useDraft(data.settings, v => save(changes(data.settings, v)))
  const set = (p: Partial<Settings>) => s.set(x => ({ ...x, ...p }))
  const toggle = (key: "enabled" | "threads" | "dmAuthor" | "reviewEnabled", title: string, hint?: string) =>
    <Row title={title} hint={hint}><Switch label={title} checked={s.draft[key]} onChange={on => set({ [key]: on })} /></Row>
  return <Form state={s}>
    {toggle("enabled", t("suggest.enabled"))}
    <Field label={t("suggest.channel")}><ChannelSelect channels={data.destinations} optional={t("none")} value={s.draft.channelId} onChange={channelId => set({ channelId })} /></Field>
    {toggle("reviewEnabled", t("suggest.review"), t("suggest.reviewHint"))}
    <Field label={t("suggest.reviewChannel")}><ChannelSelect channels={data.destinations} optional={t("none")} value={s.draft.reviewChannelId} onChange={reviewChannelId => set({ reviewChannelId })} /></Field>
    <Field label={t("suggest.upvote")}><Text max={100} value={s.draft.upvote} onChange={upvote => set({ upvote })} /></Field>
    <Field label={t("suggest.downvote")}><Text max={100} value={s.draft.downvote} onChange={downvote => set({ downvote })} /></Field>
    {toggle("threads", t("suggest.threads"))}
    {toggle("dmAuthor", t("suggest.dm"), t("suggest.dmHint"))}
    <div><p className="mb-3 text-sm font-medium">{t("suggest.blocked")}</p>
      <div className="grid min-w-0 gap-4">
        <Field label={t("roles")}><MultiPick options={rolePick(data.meta)} value={s.draft.ignoredRoles} max={250 - s.draft.ignoredUsers.length} empty={e("noRoles")} onChange={ignoredRoles => set({ ignoredRoles })} /></Field>
        <Field label={t("users")}><IdList value={s.draft.ignoredUsers} max={Math.max(2, 250 - s.draft.ignoredRoles.length)} onChange={ignoredUsers => set({ ignoredUsers })} /></Field>
      </div>
    </div>
  </Form>
}
