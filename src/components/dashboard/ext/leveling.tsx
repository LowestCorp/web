"use client"

import { useState } from "react"
import { Plus, Trash2 } from "lucide-react"
import { ActionButton, Card, ChannelSelect, Field, Form, Loading, MultiPick, Page, Row, Select, Switch, Text, btn, chanPick, rolePick, useDraft, useSection, type Base } from "./ui"
import { NumberInput, changes } from "./community-shared"
import { useMessages } from "@/components/site/locale"
import { communityMessages } from "@/lib/i18n/areas/extCommunity"
import { extMessages } from "@/lib/i18n/areas/ext"

type Reward = { level: number; roles: string[] }
type Settings = {
  enabled: boolean; destination: "channel" | "dm" | "here" | "off"; channelId: string | null; message: string; voiceMessage: string; rate: number
  rewardMode: "stack" | "replace"; leaderboardName: string; voiceXp: boolean; voiceMuted: boolean; levelUpImage: boolean; theme: string
  chatRewards: Reward[]; voiceRewards: Reward[]; ignoredChannels: string[]; ignoredRoles: string[]
}
type LevelMessage = { level: number; voice: boolean; message: string }
type Data = Base & { settings: Settings; levelMessages: LevelMessage[]; themes: { id: string; name: string }[]; channels: { id: string; name: string }[] }
type SaveFn = (c: unknown) => Promise<string | null>

/** Un formulario sobre una parte de los ajustes; guarda solo lo que cambia. */
function usePart<K extends keyof Settings>(data: Data, save: SaveFn, keys: readonly K[]) {
  const source = Object.fromEntries(keys.map(k => [k, data.settings[k]])) as Pick<Settings, K>
  const s = useDraft(source, v => save(changes(source, v)))
  return { s, set: (p: Partial<Pick<Settings, K>>) => s.set(x => ({ ...x, ...p })) }
}

export function Leveling({ guildId }: { guildId: string }) {
  const { data, error, reload, save, act } = useSection<Data>(guildId, "leveling")
  const t = useMessages(communityMessages)
  if (!data) return <Loading error={error} retry={reload} />
  return <Page title={t("levels.title")} hint={t("levels.hint")}>
    <General data={data} save={save} />
    <VoiceCard data={data} save={save} />
    <Rewards data={data} save={save} field="chatRewards" title={t("levels.chatRoles")} />
    <Rewards data={data} save={save} field="voiceRewards" title={t("levels.voiceRoles")} />
    <Messages data={data} act={act} />
    <Ignored data={data} save={save} />
  </Page>
}

function General({ data, save }: { data: Data; save: SaveFn }) {
  const t = useMessages(communityMessages)
  const { s, set } = usePart(data, save, ["enabled", "destination", "channelId", "message", "voiceMessage", "rate", "rewardMode", "leaderboardName"] as const)
  return <Form title={t("levels.general")} state={s}>
    <Row title={t("levels.enabled")}><Switch label={t("levels.enabled")} checked={s.draft.enabled} onChange={enabled => set({ enabled })} /></Row>
    <Field label={t("levels.destination")}><Select value={s.draft.destination} onChange={destination => set({ destination })}
      options={(["channel", "dm", "here", "off"] as const).map(id => ({ id, label: t(`levels.dest.${id}`) }))} /></Field>
    {s.draft.destination === "channel" && <Field label={t("levels.channel")}><ChannelSelect required channels={data.meta.channels} value={s.draft.channelId} onChange={channelId => set({ channelId })} /></Field>}
    <Field label={t("levels.message")} hint={t("levels.messageHint")}><Text area mono max={2000} value={s.draft.message} onChange={message => set({ message })} /></Field>
    <Field label={t("levels.voiceMessage")}><Text area mono max={2000} value={s.draft.voiceMessage} onChange={voiceMessage => set({ voiceMessage })} /></Field>
    <Field label={t("levels.rate")}><NumberInput value={s.draft.rate} min={0.1} max={3} step={0.01} onChange={rate => set({ rate })} /></Field>
    <Field label={t("levels.stack")}><Select value={s.draft.rewardMode} onChange={rewardMode => set({ rewardMode })}
      options={[{ id: "stack", label: t("levels.stackOn") }, { id: "replace", label: t("levels.stackOff") }]} /></Field>
    <Field label={t("levels.leaderboard")}><Text max={60} value={s.draft.leaderboardName} onChange={leaderboardName => set({ leaderboardName })} /></Field>
  </Form>
}

function VoiceCard({ data, save }: { data: Data; save: SaveFn }) {
  const t = useMessages(communityMessages)
  const { s, set } = usePart(data, save, ["voiceXp", "voiceMuted", "levelUpImage", "theme"] as const)
  return <Form title={t("levels.voiceCard")} state={s}>
    {(["voiceXp", "voiceMuted"] as const).map(key => <Row key={key} title={t(`levels.${key}`)}><Switch label={t(`levels.${key}`)} checked={s.draft[key]} onChange={on => set({ [key]: on })} /></Row>)}
    <Row title={t("levels.image")}><Switch label={t("levels.image")} checked={s.draft.levelUpImage} onChange={levelUpImage => set({ levelUpImage })} /></Row>
    <Field label={t("levels.theme")}><Select value={s.draft.theme} onChange={theme => set({ theme })} options={data.themes.map(x => ({ id: x.id, label: x.name }))} /></Field>
  </Form>
}

function Rewards({ data, save, field, title }: { data: Data; save: SaveFn; field: "chatRewards" | "voiceRewards"; title: string }) {
  const t = useMessages(communityMessages)
  const e = useMessages(extMessages)
  const { s, set } = usePart(data, save, [field] as const)
  const rows = s.draft[field]
  const update = (next: Reward[]) => set({ [field]: next } as Partial<Pick<Settings, typeof field>>)
  return <Form title={title} hint={t("levels.rolesHint")} state={s}>
    {rows.map((r, i) => <div key={i} className="flex flex-wrap items-center gap-3">
      <span className="text-sm text-white/60">{t("levels.level")}</span>
      <NumberInput value={r.level} min={1} max={Math.max(500, r.level)} onChange={level => update(rows.map((x, j) => (j === i ? { ...x, level } : x)))} />
      <div className="min-w-48 flex-1"><MultiPick options={rolePick(data.meta, true)} value={r.roles} max={3} empty={e("noRoles")} onChange={roles => update(rows.map((x, j) => (j === i ? { ...x, roles } : x)))} /></div>
      <button type="button" className={btn} aria-label={t("levels.remove")} onClick={() => update(rows.filter((_, j) => j !== i))}><Trash2 size={14} /></button>
    </div>)}
    {rows.length === 0 && <p className="text-sm text-white/50">{t("levels.empty")}</p>}
    {rows.length < 100 && <button type="button" className={btn} onClick={() => update([...rows, { level: Math.min(500, (rows.at(-1)?.level ?? 0) + 5), roles: [] }])}><Plus size={14} />{t("levels.addLevel")}</button>}
  </Form>
}

function Messages({ data, act }: { data: Data; act: (action: string, body?: unknown) => Promise<string | null> }) {
  const t = useMessages(communityMessages)
  const [level, setLevel] = useState(5)
  const [kind, setKind] = useState<"chat" | "voice">("chat")
  const [message, setMessage] = useState("")
  return <Card title={t("levels.messages")} hint={t("levels.messagesHint")}>
    {data.levelMessages.length === 0 && <p className="text-sm text-white/50">{t("levels.empty")}</p>}
    {data.levelMessages.map(m => <div key={`${m.voice}:${m.level}`} className="flex items-start justify-between gap-3 rounded-xl border border-white/[.06] p-3 text-sm">
      <div className="min-w-0"><p className="font-medium">{t("levels.level")} {m.level} · {t(m.voice ? "levels.voice" : "levels.chat")}</p><p className="line-clamp-2 whitespace-pre-wrap break-words text-white/60">{m.message}</p></div>
      <div className="flex gap-2">
        <button type="button" className={btn} onClick={() => { setLevel(m.level); setKind(m.voice ? "voice" : "chat"); setMessage(m.message) }}>{t("levels.edit")}</button>
        <ActionButton danger icon="delete" run={() => act("messageRemove", { level: m.level, voice: m.voice })}>{t("levels.remove")}</ActionButton>
      </div>
    </div>)}
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-sm text-white/60">{t("levels.level")}</span>
        <NumberInput value={level} min={1} max={500} onChange={setLevel} />
        <div className="w-40"><Select value={kind} onChange={setKind} options={[{ id: "chat", label: t("levels.chat") }, { id: "voice", label: t("levels.voice") }]} /></div>
      </div>
      <Text area mono max={4000} value={message} onChange={setMessage} />
      <ActionButton icon="add" run={async () => {
        if (!message.trim()) return null
        const err = await act("messageSave", { level, voice: kind === "voice", message }); if (!err) setMessage(""); return err
      }}>{t("levels.save")}</ActionButton>
    </div>
  </Card>
}

function Ignored({ data, save }: { data: Data; save: SaveFn }) {
  const t = useMessages(communityMessages)
  const e = useMessages(extMessages)
  const { s, set } = usePart(data, save, ["ignoredChannels", "ignoredRoles"] as const)
  return <Form title={t("levels.ignored")} state={s}>
    <div className="grid min-w-0 gap-4">
      <Field label={t("channels")}><MultiPick channels options={chanPick(data.channels)} value={s.draft.ignoredChannels} max={250 - s.draft.ignoredRoles.length} empty={e("noChannels")} onChange={ignoredChannels => set({ ignoredChannels })} /></Field>
      <Field label={t("roles")}><MultiPick options={rolePick(data.meta)} value={s.draft.ignoredRoles} max={250 - s.draft.ignoredChannels.length} empty={e("noRoles")} onChange={ignoredRoles => set({ ignoredRoles })} /></Field>
    </div>
  </Form>
}
