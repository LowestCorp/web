"use client"

import { useEffect } from "react"
import { ExternalLink, Pause, Play, SkipForward } from "lucide-react"
import {
  ActionButton, Card, ChannelSelect, Field, Form, Loading, Page, Pill, Row, RoleSelect, Select, Switch, ago, useDraft, useSection,
  type Base,
} from "./ui"

type Settings = { djRoleId: string | null; volume: number; autoplay: boolean; autodj: boolean; maxBitrate: boolean; voiceStatus: boolean; panelStyle: "text" | "card" }
type Bot = { slot: string; name: string; alive: boolean; inGuild: boolean | null; guilds: number; invite: string | null; version: string | null; heartbeat: string | null; channelId: string | null; textChannelId: string | null; status: "connected" | "requested" | "disabled" | "error" }
type Track = { title: string; artist: string; length: number; url: string | null; requestedBy: string | null }
type Playing = { slot: string; channelId: string; paused: boolean; position: number; volume: number; current: Track | null; queue: Track[]; loop: string }
type Data = Base & { settings: Settings; bots: Bot[]; nowPlaying: Playing | null }

const clock = (ms: number) => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}`

export function Music({ guildId }: { guildId: string }) {
  const { data, error, reload, save, act } = useSection<Data>(guildId, "music")
  // El panel "Now playing" se refresca solo mientras esta abierto.
  useEffect(() => {
    const t = setInterval(() => { if (!document.hidden) void reload().catch(() => {}) }, 15000)
    return () => clearInterval(t)
  }, [reload])
  if (!data) return <Loading error={error} retry={reload} />
  return <Page title="Music" hint="Player settings, 24/7 channels and the lowest music bots in this server.">
    <NowPlaying data={data} act={act} />
    <PlayerSettings data={data} save={save} />
    <Slots data={data} save={save} />
  </Page>
}

function NowPlaying({ data, act }: { data: Data; act: (a: string, b?: unknown) => Promise<string | null> }) {
  const np = data.nowPlaying
  const bot = np ? data.bots.find(b => b.slot === np.slot) : null
  return <Card title="Now playing" hint="Live view of the player. Controls work like the buttons in Discord.">
    {!np?.current ? <p className="text-sm text-white/50">Nothing is playing right now.</p> : <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="truncate text-base font-medium">{np.current.url ? <a href={np.current.url} target="_blank" rel="noreferrer" className="hover:underline">{np.current.title}</a> : np.current.title}</p>
          <p className="truncate text-sm text-white/55">{np.current.artist} · {clock(np.position)} / {clock(np.current.length)} · {bot?.name ?? "lowest"} · volume {np.volume}%{np.loop !== "off" ? ` · loop ${np.loop}` : ""}</p>
        </div>
        <div className="flex gap-2">
          <ActionButton run={() => act("control", { slot: np.slot, channelId: np.channelId, action: np.paused ? "resume" : "pause" })}>
            {np.paused ? <Play size={14} /> : <Pause size={14} />}{np.paused ? "Resume" : "Pause"}
          </ActionButton>
          <ActionButton run={() => act("control", { slot: np.slot, channelId: np.channelId, action: "skip" })}><SkipForward size={14} />Skip</ActionButton>
        </div>
      </div>
      {np.queue.length > 0 && <ol className="space-y-1 text-sm text-white/60">
        {np.queue.map((t, i) => <li key={i} className="truncate">{i + 1}. {t.title} <span className="text-white/35">— {t.artist}</span></li>)}
      </ol>}
    </>}
  </Card>
}

function PlayerSettings({ data, save }: { data: Data; save: (c: unknown) => Promise<string | null> }) {
  const s = useDraft(data.settings, v => save(v))
  const d = s.draft
  const set = (p: Partial<Settings>) => s.set(x => ({ ...x, ...p }))
  return <Form title="Player" hint="Used by lowest and every music bot." state={s}>
    <Field label="DJ role" hint="Can use the player without being in the call"><RoleSelect value={d.djRoleId} onChange={djRoleId => set({ djRoleId })} roles={data.meta.roles} optional="No DJ role" /></Field>
    <Field label={`Default volume: ${d.volume}%`}>
      <input type="range" min={1} max={100} value={d.volume} className="w-full accent-brand-500" onChange={e => set({ volume: Number(e.target.value) })} />
    </Field>
    <Row title="Auto-Mix" hint="Keep playing related songs when the queue ends."><Switch label="Auto-Mix" checked={d.autoplay} onChange={autoplay => set({ autoplay })} /></Row>
    <Row title="Auto-DJ" hint="Keep playing songs by the artist when nothing is queued."><Switch label="Auto-DJ" checked={d.autodj} onChange={autodj => set({ autodj })} /></Row>
    <Row title="Voice status" hint="Show the song as the voice channel status."><Switch label="Voice status" checked={d.voiceStatus} onChange={voiceStatus => set({ voiceStatus })} /></Row>
    <Row title="Max bitrate" hint="Raise the channel bitrate to the boost level maximum when joining."><Switch label="Max bitrate" checked={d.maxBitrate} onChange={maxBitrate => set({ maxBitrate })} /></Row>
    <Field label="Player style"><Select value={d.panelStyle} onChange={panelStyle => set({ panelStyle })} options={[{ id: "text", label: "Text only" }, { id: "card", label: "Card" }]} /></Field>
  </Form>
}

function Slots({ data, save }: { data: Data; save: (c: unknown) => Promise<string | null> }) {
  const initial = Object.fromEntries(data.bots.map(b => [b.slot, { channelId: b.channelId, textChannelId: b.textChannelId }]))
  const s = useDraft(initial, v => {
    const slots = Object.fromEntries(Object.entries(v).map(([slot, value]) => [slot, {
      ...(value.channelId !== initial[slot].channelId && { channelId: value.channelId }),
      ...(value.textChannelId !== initial[slot].textChannelId && { textChannelId: value.textChannelId }),
    }] as const).filter(([, changes]) => Object.keys(changes).length))
    return save({ slots })
  })
  const set = (slot: string, p: Partial<{ channelId: string | null; textChannelId: string | null }>) => s.set(x => ({ ...x, [slot]: { ...x[slot], ...p } }))
  return <Form title="24/7 channels and bots" hint="Each bot stays in its voice channel 24/7. Leave it empty to turn it off." state={s}>
    {data.bots.map(b => <div key={b.slot} className="space-y-3 rounded-xl border border-white/[.06] p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-medium">{b.name}</p>
        <div className="flex flex-wrap items-center gap-2">
          <Pill on={b.alive}>{b.alive ? "Online" : "Offline"}</Pill>
          <Pill on={!!b.inGuild}>{b.inGuild == null ? "Membership unknown" : b.inGuild ? "In this server" : "Not in this server"}</Pill>
          <Pill on={b.status === "connected"}>24/7: {b.status ?? "unknown"}</Pill>
          {b.slot !== "main" && <span className="text-xs text-white/40">{b.guilds} servers{b.heartbeat ? ` · seen ${ago(b.heartbeat)}` : ""}</span>}
          {b.invite && <a href={b.invite} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-brand-200 underline">Invite <ExternalLink size={12} /></a>}
        </div>
      </div>
      <div className="grid min-w-0 gap-4">
        <Field label="24/7 voice channel"><ChannelSelect prefix="🔊 " value={s.draft[b.slot]?.channelId ?? null} channels={data.meta.voice} optional="Off" onChange={channelId => set(b.slot, { channelId })} /></Field>
        {b.slot === "main" && <Field label="Player messages in"><ChannelSelect value={s.draft[b.slot]?.textChannelId ?? null} channels={data.meta.channels} optional="Where the song starts" onChange={textChannelId => set(b.slot, { textChannelId })} /></Field>}
      </div>
    </div>)}
  </Form>
}
