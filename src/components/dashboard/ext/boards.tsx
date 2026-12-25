"use client"

import { ActionButton, ChannelSelect, Field, Form, Loading, Page, Row, Switch, Text, useDraft, useSection, type Base } from "./ui"
import { IgnorePicker, NumberInput, changes } from "./community-shared"
import { useMessages } from "@/components/site/locale"
import { communityMessages } from "@/lib/i18n/areas/ext-community"
import { format } from "@/lib/i18n"

type Kind = "starboard" | "clownboard"
type Settings = {
  enabled: boolean; channelId: string | null; emoji: string; threshold: number; color: string | null; ignored: string[]
  selfStar: boolean; attachments: boolean; timestamp: boolean; jumpUrl: boolean
}
type Data = Base & { settings: Record<Kind, Settings>; destinations: { id: string; name: string }[]; channels: { id: string; name: string }[] }

export function Board({ guildId, kind }: { guildId: string; kind: Kind }) {
  const { data, error, reload, save, act } = useSection<Data>(guildId, "boards")
  const t = useMessages(communityMessages)
  if (!data) return <Loading error={error} retry={reload} />
  return <Page title={t(`board.${kind}`)} hint={t(`board.${kind}Hint`)}>
    <BoardForm key={kind} kind={kind} data={data} save={save} />
    <ActionButton danger confirm={format(t("board.resetConfirm"), { board: t(`board.${kind}`) })} run={() => act("reset", { board: kind })}>{t("board.reset")}</ActionButton>
  </Page>
}

function BoardForm({ kind, data, save }: { kind: Kind; data: Data; save: (c: unknown) => Promise<string | null> }) {
  const t = useMessages(communityMessages)
  const source = data.settings[kind]
  const s = useDraft(source, async v => save({ [kind]: changes(source, v) }))
  const set = (p: Partial<Settings>) => s.set(x => ({ ...x, ...p }))
  return <Form state={s}>
    <Row title={t("board.enabled")} hint={t("board.enabledHint")}><Switch label={t("board.enabled")} checked={s.draft.enabled} onChange={enabled => set({ enabled })} /></Row>
    <Field label={t("board.channel")}><ChannelSelect channels={data.destinations} optional={t("none")} value={s.draft.channelId} onChange={channelId => set({ channelId })} /></Field>
    <Field label={t("board.emoji")} hint={t("board.emojiHint")}><Text max={100} value={s.draft.emoji} onChange={emoji => set({ emoji })} /></Field>
    <Field label={t("board.threshold")} hint={t("board.thresholdHint")}><NumberInput value={s.draft.threshold} min={Math.min(3, source.threshold)} max={100} onChange={threshold => set({ threshold })} /></Field>
    <Field label={t("board.color")} hint={t("board.colorHint")}><Text mono max={7} placeholder="#f5c542" value={s.draft.color ?? ""} onChange={color => set({ color: color || null })} /></Field>
    <div>
      <p className="mb-2 text-sm font-medium">{t("board.options")}</p>
      {(["attachments", "timestamp", "jumpUrl", "selfStar"] as const).map(key =>
        <Row key={key} title={t(`board.${key}`)}><Switch label={t(`board.${key}`)} checked={s.draft[key]} onChange={on => set({ [key]: on })} /></Row>)}
    </div>
    <div><p className="mb-3 text-sm font-medium">{t("board.ignored")}</p>
      <IgnorePicker value={s.draft.ignored} channels={data.channels} meta={data.meta} max={250} onChange={ignored => set({ ignored })} />
    </div>
  </Form>
}
