"use client"

import { useState } from "react"
import { ActionButton, Card, ChannelSelect, Field, Form, Loading, Page, Row, Select, Switch, Text, nameOf, useDraft, useSection, useErrorText, type Base } from "./ui"
import { useMessages } from "@/components/site/locale"
import { extMessages } from "@/lib/i18n/areas/ext"

type Data = Base & {
  settings: { reposter: { enabled: boolean } }
  platforms: { id: string; hint: string }[]
  feeds: { platform: string; account: string; channelId: string; lastSentAt: string | null }[]
  maxPerPlatform: number
}
type Save = (changes: unknown) => Promise<string | null>

const NAMES: Record<string, string> = { youtube: "YouTube", tiktok: "TikTok", bluesky: "Bluesky", subreddit: "Subreddit", pinterest: "Pinterest", twitch: "Twitch", kick: "Kick", telegram: "Telegram", mastodon: "Mastodon", soundcloud: "SoundCloud", snapchat: "Snapchat" }
const platformName = (id: string) => NAMES[id] ?? id

export function Social({ guildId }: { guildId: string }) {
  const { data, error, reload, save, act } = useSection<Data>(guildId, "social")
  const [platform, setPlatform] = useState("youtube")
  const [account, setAccount] = useState("")
  const [channelId, setChannelId] = useState<string | null>(null)
  const t = useMessages(extMessages)
  const errorText = useErrorText()
  if (!data) return <Loading error={error} retry={reload} />
  const current = data.platforms.find(p => p.id === platform) ?? data.platforms[0]
  // El bot manda la pista en inglés; se traduce si la conocemos.
  const accountHint = errorText(current.hint)

  return <Page title={t("social.title")} hint={t("social.hint")}>
    <Reposter settings={data.settings.reposter} save={save} />
    <Card title={t("social.feeds", { n: data.feeds.length })} hint={t("social.feedsHint", { n: data.maxPerPlatform })}>
      {!data.feeds.length && <p className="text-sm text-white/45">{t("social.empty")}</p>}
      {data.feeds.map(f => <Row key={`${f.platform}:${f.account}`} title={`${platformName(f.platform)} · ${f.account}`} hint={`# ${nameOf(data.meta.all, f.channelId)}`}>
        <ActionButton danger icon="delete" confirm={t("social.confirm")} run={() => act("feedRemove", { platform: f.platform, account: f.account })}>{t("remove")}</ActionButton>
      </Row>)}
      <Field label={t("social.platform")}><Select value={current.id} onChange={setPlatform} options={data.platforms.map(p => ({ id: p.id, label: platformName(p.id) }))} /></Field>
      <Field label={t("social.account")} hint={accountHint}><Text max={100} value={account} onChange={setAccount} placeholder={accountHint} /></Field>
      <Field label={t("channel")}><ChannelSelect value={channelId} onChange={setChannelId} channels={data.meta.channels} /></Field>
      <ActionButton icon="add" run={async () => {
        if (!account.trim() || !channelId) return t("social.need")
        const issue = await act("feedAdd", { platform: current.id, account: account.trim(), channelId })
        if (!issue) setAccount("")
        return issue
      }}>{t("social.add")}</ActionButton>
    </Card>
  </Page>
}

function Reposter({ settings, save }: { settings: { enabled: boolean }; save: Save }) {
  const t = useMessages(extMessages)
  const s = useDraft(settings, reposter => save({ reposter }))
  return <Form title={t("social.reposter")} state={s}>
    <Row title={t("social.repost")} hint={t("social.repostHint")}>
      <Switch label={t("social.repost")} checked={s.draft.enabled} onChange={enabled => s.set({ enabled })} />
    </Row>
  </Form>
}
