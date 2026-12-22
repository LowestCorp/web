"use client"

import { useState } from "react"
import { ActionButton, Card, ChannelSelect, Field, Form, Loading, Page, Row, Select, Switch, Text, nameOf, useDraft, useSection, type Base } from "./ui"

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
  if (!data) return <Loading error={error} retry={reload} />
  const current = data.platforms.find(p => p.id === platform) ?? data.platforms[0]

  return <Page title="Social feeds" hint="Announce new posts from public accounts and repost social links.">
    <Reposter settings={data.settings.reposter} save={save} />
    <Card title={`Feeds (${data.feeds.length})`} hint={`Up to ${data.maxPerPlatform} accounts per platform. lowest checks for new posts automatically.`}>
      {!data.feeds.length && <p className="text-sm text-white/45">No alerts yet.</p>}
      {data.feeds.map(f => <Row key={`${f.platform}:${f.account}`} title={`${platformName(f.platform)} · ${f.account}`} hint={`# ${nameOf(data.meta.all, f.channelId)}`}>
        <ActionButton danger icon="delete" confirm="Remove this alert?" run={() => act("feedRemove", { platform: f.platform, account: f.account })}>Remove</ActionButton>
      </Row>)}
      <Field label="Platform"><Select value={current.id} onChange={setPlatform} options={data.platforms.map(p => ({ id: p.id, label: platformName(p.id) }))} /></Field>
      <Field label="Account" hint={current.hint}><Text max={100} value={account} onChange={setAccount} placeholder={current.hint} /></Field>
      <Field label="Channel"><ChannelSelect value={channelId} onChange={setChannelId} channels={data.meta.channels} /></Field>
      <ActionButton icon="add" run={async () => {
        if (!account.trim() || !channelId) return "Enter an account and pick a channel."
        const issue = await act("feedAdd", { platform: current.id, account: account.trim(), channelId })
        if (!issue) setAccount("")
        return issue
      }}>Add alert</ActionButton>
    </Card>
  </Page>
}

function Reposter({ settings, save }: { settings: { enabled: boolean }; save: Save }) {
  const s = useDraft(settings, reposter => save({ reposter }))
  return <Form title="Reposter" state={s}>
    <Row title="Repost links" hint="Show TikTok and X links posted in chat directly in Discord.">
      <Switch label="Repost links" checked={s.draft.enabled} onChange={enabled => s.set({ enabled })} />
    </Row>
  </Form>
}
