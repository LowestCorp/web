"use client"

import { useEffect } from "react"
import { ExternalLink, Pause, Play, SkipForward } from "lucide-react"
import {
  ActionButton, Card, ChannelSelect, Field, Form, Loading, Page, Pill, Row, RoleSelect, Select, Switch, ago, useDraft, useSection,
  type Base,
} from "./ui"
import { useLocale, useMessages } from "@/components/site/locale"
import { extMessages } from "@/lib/i18n/areas/ext"

type Settings = { djRoleId: string | null; volume: number; autoplay: boolean; autodj: boolean; maxBitrate: boolean; voiceStatus: boolean; panelStyle: "text" | "card" }
type Bot = { slot: string; name: string; alive: boolean; inGuild: boolean | null; guilds: number; invite: string | null; version: string | null; heartbeat: string | null; channelId: string | null; textChannelId: string | null; status: "connected" | "requested" | "disabled" | "error" }
type Track = { title: string; artist: string; length: number; url: string | null; requestedBy: string | null }
type Playing = { slot: string; channelId: string; paused: boolean; position: number; volume: number; current: Track | null; queue: Track[]; loop: string }
type Data = Base & { settings: Settings; bots: Bot[]; nowPlaying: Playing | null }

const clock = (ms: number) => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}`

export function Music({ guildId }: { guildId: string }) {
  const { data, error, reload, save, act } = useSection<Data>(guildId, "music")
  const t = useMessages(extMessages)
  // El panel "Now playing" se refresca solo mientras esta abierto.
  useEffect(() => {
    const timer = setInterval(() => { if (!document.hidden) void reload().catch(() => {}) }, 15000)
    return () => clearInterval(timer)
  }, [reload])
  if (!data) return <Loading error={error} retry={reload} />
  return <Page title={t("music.title")} hint={t("music.hint")}>
    <NowPlaying data={data} act={act} />
    <PlayerSettings data={data} save={save} />
    <Slots data={data} save={save} />
  </Page>
}

function NowPlaying({ data, act }: { data: Data; act: (a: string, b?: unknown) => Promise<string | null> }) {
  const t = useMessages(extMessages)
  const np = data.nowPlaying
  const bot = np ? data.bots.find(b => b.slot === np.slot) : null
  return <Card title={t("music.now")} hint={t("music.nowHint")}>
    {!np?.current ? <p className="text-sm text-white/50">{t("music.nothing")}</p> : <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="truncate text-base font-medium">{np.current.url ? <a href={np.current.url} target="_blank" rel="noreferrer" className="hover:underline">{np.current.title}</a> : np.current.title}</p>
          <p className="truncate text-sm text-white/55">{np.current.artist} · {clock(np.position)} / {clock(np.current.length)} · {bot?.name ?? "lowest"} · {t("music.volume", { n: np.volume })}{np.loop !== "off" ? ` · ${np.loop === "track" || np.loop === "queue" ? t(`music.loop.${np.loop}`) : `loop ${np.loop}`}` : ""}</p>
        </div>
        <div className="flex gap-2">
          <ActionButton run={() => act("control", { slot: np.slot, channelId: np.channelId, action: np.paused ? "resume" : "pause" })}>
            {np.paused ? <Play size={14} /> : <Pause size={14} />}{t(np.paused ? "music.resume" : "music.pause")}
          </ActionButton>
          <ActionButton run={() => act("control", { slot: np.slot, channelId: np.channelId, action: "skip" })}><SkipForward size={14} />{t("music.skip")}</ActionButton>
        </div>
      </div>
      {np.queue.length > 0 && <ol className="space-y-1 text-sm text-white/60">
        {np.queue.map((track, i) => <li key={i} className="truncate">{i + 1}. {track.title} <span className="text-white/35">— {track.artist}</span></li>)}
      </ol>}
    </>}
  </Card>
}

function PlayerSettings({ data, save }: { data: Data; save: (c: unknown) => Promise<string | null> }) {
  const t = useMessages(extMessages)
  const s = useDraft(data.settings, v => save(v))
  const d = s.draft
  const set = (p: Partial<Settings>) => s.set(x => ({ ...x, ...p }))
  return <Form title={t("music.player")} hint={t("music.playerHint")} state={s}>
    <Field label={t("music.dj")} hint={t("music.djHint")}><RoleSelect value={d.djRoleId} onChange={djRoleId => set({ djRoleId })} roles={data.meta.roles} optional={t("music.noDj")} /></Field>
    <Field label={t("music.defaultVolume", { n: d.volume })}>
      <input type="range" min={1} max={100} value={d.volume} className="w-full accent-brand-500" onChange={e => set({ volume: Number(e.target.value) })} />
    </Field>
    <Row title={t("music.automix")} hint={t("music.automixHint")}><Switch label={t("music.automix")} checked={d.autoplay} onChange={autoplay => set({ autoplay })} /></Row>
    <Row title={t("music.autodj")} hint={t("music.autodjHint")}><Switch label={t("music.autodj")} checked={d.autodj} onChange={autodj => set({ autodj })} /></Row>
    <Row title={t("music.voiceStatus")} hint={t("music.voiceStatusHint")}><Switch label={t("music.voiceStatus")} checked={d.voiceStatus} onChange={voiceStatus => set({ voiceStatus })} /></Row>
    <Row title={t("music.maxBitrate")} hint={t("music.maxBitrateHint")}><Switch label={t("music.maxBitrate")} checked={d.maxBitrate} onChange={maxBitrate => set({ maxBitrate })} /></Row>
    <Field label={t("music.style")}><Select value={d.panelStyle} onChange={panelStyle => set({ panelStyle })} options={[{ id: "text", label: t("music.textOnly") }, { id: "card", label: t("music.cardStyle") }]} /></Field>
  </Form>
}

function Slots({ data, save }: { data: Data; save: (c: unknown) => Promise<string | null> }) {
  const t = useMessages(extMessages)
  const locale = useLocale()
  const initial = Object.fromEntries(data.bots.map(b => [b.slot, { channelId: b.channelId, textChannelId: b.textChannelId }]))
  const s = useDraft(initial, v => {
    const slots = Object.fromEntries(Object.entries(v).map(([slot, value]) => [slot, {
      ...(value.channelId !== initial[slot].channelId && { channelId: value.channelId }),
      ...(value.textChannelId !== initial[slot].textChannelId && { textChannelId: value.textChannelId }),
    }] as const).filter(([, changes]) => Object.keys(changes).length))
    return save({ slots })
  })
  const set = (slot: string, p: Partial<{ channelId: string | null; textChannelId: string | null }>) => s.set(x => ({ ...x, [slot]: { ...x[slot], ...p } }))
  return <Form title={t("music.slots")} hint={t("music.slotsHint")} state={s}>
    {data.bots.map(b => <div key={b.slot} className="space-y-3 rounded-xl border border-white/[.06] p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-medium">{b.name}</p>
        <div className="flex flex-wrap items-center gap-2">
          <Pill on={b.alive}>{t(b.alive ? "bot.online" : "bot.offline")}</Pill>
          <Pill on={!!b.inGuild}>{t(b.inGuild == null ? "bot.unknownMembership" : b.inGuild ? "bot.inServer" : "bot.notInServer")}</Pill>
          <Pill on={b.status === "connected"}>24/7: {t(`music.status.${b.status ?? "unknown"}`)}</Pill>
          {b.slot !== "main" && <span className="text-xs text-white/40">{t("bot.servers", { n: b.guilds })}{b.heartbeat ? ` · ${t("bot.seen", { date: ago(b.heartbeat, locale) })}` : ""}</span>}
          {b.invite && <a href={b.invite} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-brand-200 underline">{t("bot.invite")} <ExternalLink size={12} /></a>}
        </div>
      </div>
      <div className="grid min-w-0 gap-4">
        <Field label={t("music.channel247")}><ChannelSelect prefix="🔊 " value={s.draft[b.slot]?.channelId ?? null} channels={data.meta.voice} optional={t("off")} onChange={channelId => set(b.slot, { channelId })} /></Field>
        {b.slot === "main" && <Field label={t("music.messagesIn")}><ChannelSelect value={s.draft[b.slot]?.textChannelId ?? null} channels={data.meta.channels} optional={t("music.whereStarts")} onChange={textChannelId => set(b.slot, { textChannelId })} /></Field>}
      </div>
    </div>)}
  </Form>
}
