"use client"

import { useState } from "react"
import { Plus, Trash2 } from "lucide-react"
import {
  ActionButton, Card, ChannelSelect, Field, Form, IdList, LineList, Loading, MultiPick, Num, Page, RoleSelect, Row, Select, Switch, Text,
  ago, btn, btnPrimary, chanPick, input, nameOf, rolePick, useDraft, useSection, type Base,
} from "./ui"

type Mult = { type: "role" | "channel"; id: string; value: number }
type Settings = {
  rewards: { level: number; roleId: string }[]
  ignoredChannels: string[]
  xp: { minXp: number; maxXp: number; cooldown: number; announce: "channel" | "dm" | "off"; rewardMode: "stack" | "replace" }
  ignoredRoles: string[]
  multipliers: Mult[]
  event: { value: number; until: string | null }
  autorole: { delay: number; waitScreening: boolean }
  booster: { enabled: boolean; baseRoleId: string | null; awardRoleId: string | null; limit: number; blockedWords: string[] }
  restore: { auto: boolean }
  giveaway: { users: string[]; roles: string[] }
}
type RR = { messageId: string; channelId: string | null; mode: "normal" | "unique" | "verify" | "drop"; requiredRoleId: string | null; roles: { emoji: string; roleId: string }[] }
type Data = Base & {
  settings: Settings; reactionRoles: RR[]
  giveaways: { messageId: string; channelId: string; prize: string; winners: number; endTime: number; paused: boolean; hostId: string }[]
}
type SaveFn = (c: unknown) => Promise<string | null>
type ActFn = (a: string, b?: unknown) => Promise<string | null>

/* ---------------- XP, rewards ---------------- */
export function LevelsXp({ guildId }: { guildId: string }) {
  const { data, error, reload, save } = useSection<Data>(guildId, "levels")
  if (!data) return <Loading error={error} retry={reload} />
  return <Page title="XP and rewards" hint="Tune how members earn XP and which roles they unlock. The level-up message is in Levels.">
    <XpForm data={data} save={save} />
    <Rewards data={data} save={save} />
    <Multipliers data={data} save={save} />
    <Ignored data={data} save={save} />
  </Page>
}

function XpForm({ data, save }: { data: Data; save: SaveFn }) {
  const s = useDraft(data.settings.xp, v => save({ xp: v }))
  const set = (p: Partial<Settings["xp"]>) => s.set(x => ({ ...x, ...p }))
  return <Form title="XP rate" state={s}>
    <div className="grid gap-5 sm:grid-cols-3">
      <Field label="Minimum XP per message"><Num wide value={s.draft.minXp} min={1} max={1000} onChange={minXp => set({ minXp })} /></Field>
      <Field label="Maximum XP per message"><Num wide value={s.draft.maxXp} min={1} max={1000} onChange={maxXp => set({ maxXp })} /></Field>
      <Field label="Cooldown (seconds)"><Num wide value={s.draft.cooldown} min={0} max={3600} onChange={cooldown => set({ cooldown })} /></Field>
    </div>
    <div className="grid gap-5 sm:grid-cols-2">
      <Field label="Level-up announcement"><Select value={s.draft.announce} onChange={announce => set({ announce })} options={[{ id: "channel", label: "In a channel" }, { id: "dm", label: "Direct message" }, { id: "off", label: "Off" }]} /></Field>
      <Field label="Reward roles"><Select value={s.draft.rewardMode} onChange={rewardMode => set({ rewardMode })} options={[{ id: "stack", label: "Keep previous rewards" }, { id: "replace", label: "Replace with the newest" }]} /></Field>
    </div>
  </Form>
}

function Rewards({ data, save }: { data: Data; save: SaveFn }) {
  const s = useDraft(data.settings.rewards, v => save({ rewards: v }))
  return <Form title="Level rewards" hint="Roles given when a member reaches a level." state={s}>
    {s.draft.map((r, i) => <div key={i} className="flex flex-wrap items-center gap-3">
      <span className="text-sm text-white/60">Level</span>
      <Num value={r.level} min={1} max={1000} onChange={level => s.set(x => x.map((y, j) => (j === i ? { ...y, level } : y)))} />
      <div className="min-w-48 flex-1"><RoleSelect assignable roles={data.meta.roles} value={r.roleId || null} onChange={roleId => s.set(x => x.map((y, j) => (j === i ? { ...y, roleId: roleId ?? "" } : y)))} /></div>
      <button type="button" className={btn} aria-label="Remove" onClick={() => s.set(x => x.filter((_, j) => j !== i))}><Trash2 size={14} /></button>
    </div>)}
    {s.draft.length === 0 && <p className="text-sm text-white/50">No rewards.</p>}
    {s.draft.length < 50 && <button type="button" className={btn} onClick={() => s.set(x => [...x, { level: (x.at(-1)?.level ?? 0) + 5, roleId: data.meta.roles.find(r => r.give)?.id ?? "" }])}><Plus size={14} />Add reward</button>}
  </Form>
}

function Multipliers({ data, save }: { data: Data; save: SaveFn }) {
  const s = useDraft({ multipliers: data.settings.multipliers, event: data.settings.event }, v => save(v))
  const until = s.draft.event.until ? s.draft.event.until.slice(0, 10) : ""
  return <Form title="Multipliers and XP event" hint="Boost XP in a role or channel, or for everyone during an event." state={s}>
    {s.draft.multipliers.map((m, i) => <div key={i} className="flex flex-wrap items-center gap-3">
      <div className="w-32"><Select value={m.type} onChange={type => s.set(x => ({ ...x, multipliers: x.multipliers.map((y, j) => (j === i ? { type, id: "", value: y.value } : y)) }))} options={[{ id: "role", label: "Role" }, { id: "channel", label: "Channel" }]} /></div>
      <div className="min-w-48 flex-1">
        {m.type === "role"
          ? <RoleSelect roles={data.meta.roles} value={m.id || null} onChange={id => s.set(x => ({ ...x, multipliers: x.multipliers.map((y, j) => (j === i ? { ...y, id: id ?? "" } : y)) }))} />
          : <ChannelSelect channels={data.meta.all} prefix="" value={m.id || null} onChange={id => s.set(x => ({ ...x, multipliers: x.multipliers.map((y, j) => (j === i ? { ...y, id: id ?? "" } : y)) }))} />}
      </div>
      <span className="text-sm text-white/60">×</span>
      <input type="number" className={`${input} w-24 text-center`} min={0.1} max={10} step={0.1} value={m.value} onChange={e => s.set(x => ({ ...x, multipliers: x.multipliers.map((y, j) => (j === i ? { ...y, value: Math.max(0.1, Math.min(10, Number(e.target.value) || 1)) } : y)) }))} />
      <button type="button" className={btn} aria-label="Remove" onClick={() => s.set(x => ({ ...x, multipliers: x.multipliers.filter((_, j) => j !== i) }))}><Trash2 size={14} /></button>
    </div>)}
    {s.draft.multipliers.length < 25 && <button type="button" className={btn} onClick={() => s.set(x => ({ ...x, multipliers: [...x.multipliers, { type: "role", id: "", value: 2 }] }))}><Plus size={14} />Add multiplier</button>}
    <div className="grid gap-5 sm:grid-cols-2">
      <Field label="Event multiplier (×)"><input type="number" className={`${input} w-28 text-center`} min={1} max={10} step={0.5} value={s.draft.event.value} onChange={e => s.set(x => ({ ...x, event: { ...x.event, value: Math.max(1, Math.min(10, Number(e.target.value) || 1)) } }))} /></Field>
      <Field label="Event ends" hint="Empty = no event"><input type="date" className={input} value={until} min={new Date().toISOString().slice(0, 10)} onChange={e => s.set(x => ({ ...x, event: { ...x.event, until: e.target.value ? new Date(`${e.target.value}T23:59:00Z`).toISOString() : null } }))} /></Field>
    </div>
  </Form>
}

function Ignored({ data, save }: { data: Data; save: SaveFn }) {
  const s = useDraft({ ignoredChannels: data.settings.ignoredChannels, ignoredRoles: data.settings.ignoredRoles }, v => save(v))
  return <Form title="No XP in" state={s}>
    <div className="grid gap-4 lg:grid-cols-2">
      <Field label="Channels"><MultiPick options={chanPick(data.meta.all)} value={s.draft.ignoredChannels} max={100} empty="No channels." onChange={ignoredChannels => s.set(x => ({ ...x, ignoredChannels }))} /></Field>
      <Field label="Roles"><MultiPick options={rolePick(data.meta)} value={s.draft.ignoredRoles} max={50} empty="No roles." onChange={ignoredRoles => s.set(x => ({ ...x, ignoredRoles }))} /></Field>
    </div>
  </Form>
}

/* ---------------- Roles ---------------- */
export function LevelsRoles({ guildId }: { guildId: string }) {
  const { data, error, reload, save, act } = useSection<Data>(guildId, "levels")
  if (!data) return <Loading error={error} retry={reload} />
  return <Page title="Role tools" hint="Reaction roles, autorole timing, booster roles and role restore.">
    <ReactionRoles data={data} act={act} />
    <Auto data={data} save={save} />
    <Booster data={data} save={save} />
  </Page>
}

function ReactionRoles({ data, act }: { data: Data; act: ActFn }) {
  return <Card title="Reaction roles" hint="Create them in Discord with the reactionrole command. Change how they behave here.">
    {data.reactionRoles.length === 0 && <p className="text-sm text-white/50">No reaction roles.</p>}
    {data.reactionRoles.map(r => <RRItem key={r.messageId} rr={r} data={data} act={act} />)}
  </Card>
}

function RRItem({ rr, data, act }: { rr: RR; data: Data; act: ActFn }) {
  const [mode, setMode] = useState(rr.mode)
  const [req, setReq] = useState<string | null>(rr.requiredRoleId)
  const [msg, setMsg] = useState<string | null>(null)
  return <div className="space-y-3 rounded-xl border border-white/[.06] p-4">
    <p className="text-sm font-medium">Message <span className="font-mono text-white/60">{rr.messageId}</span>{rr.channelId ? ` · #${nameOf(data.meta.all, rr.channelId)}` : ""}</p>
    <div className="flex flex-wrap gap-2">
      {rr.roles.map(x => <span key={x.emoji + x.roleId} className="inline-flex items-center gap-2 rounded-lg bg-white/[.05] px-2.5 py-1 text-sm">
        {x.emoji} @{nameOf(data.meta.roles, x.roleId)}
        <ActionButton danger icon="delete" confirm="Remove this reaction role?" run={() => act("reactionRoleRemove", { messageId: rr.messageId, emoji: x.emoji })}>{""}</ActionButton>
      </span>)}
    </div>
    <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
      <Field label="Mode"><Select value={mode} onChange={setMode} options={[{ id: "normal", label: "Normal" }, { id: "unique", label: "Only one role" }, { id: "verify", label: "Verify (can't remove)" }, { id: "drop", label: "Drop (remove on react)" }]} /></Field>
      <Field label="Required role"><RoleSelect optional="Nobody required" roles={data.meta.roles} value={req} onChange={setReq} /></Field>
      <button type="button" className={btnPrimary} disabled={mode === rr.mode && req === rr.requiredRoleId} onClick={async () => setMsg(await act("reactionRoleMode", { messageId: rr.messageId, mode, requiredRoleId: req }))}>Save</button>
    </div>
    {msg && <p className="text-sm text-rose-300">{msg}</p>}
  </div>
}

function Auto({ data, save }: { data: Data; save: SaveFn }) {
  const s = useDraft({ autorole: data.settings.autorole, restore: data.settings.restore }, v => save(v))
  return <Form title="Autorole and role restore" hint="Which roles are given is set in Autoroles." state={s}>
    <Field label="Delay before giving the roles (seconds)"><Num wide value={s.draft.autorole.delay} min={0} max={86400} onChange={delay => s.set(x => ({ ...x, autorole: { ...x.autorole, delay } }))} /></Field>
    <Row title="Wait for rules screening" hint="Give the roles after the member accepts the server rules."><Switch label="Wait for screening" checked={s.draft.autorole.waitScreening} onChange={waitScreening => s.set(x => ({ ...x, autorole: { ...x.autorole, waitScreening } }))} /></Row>
    <Row title="Restore roles on rejoin" hint="Give back the roles a member had when they come back within 30 days."><Switch label="Restore roles" checked={s.draft.restore.auto} onChange={auto => s.set(x => ({ ...x, restore: { auto } }))} /></Row>
  </Form>
}

function Booster({ data, save }: { data: Data; save: SaveFn }) {
  const s = useDraft(data.settings.booster, v => save({ booster: v }))
  const set = (p: Partial<Settings["booster"]>) => s.set(x => ({ ...x, ...p }))
  return <Form title="Booster roles" hint="Boosters can create their own role." state={s}>
    <Row title="Enabled"><Switch label="Booster roles" checked={s.draft.enabled} onChange={enabled => set({ enabled })} /></Row>
    <div className="grid gap-5 sm:grid-cols-2">
      <Field label="Place roles under"><RoleSelect assignable optional="Default" roles={data.meta.roles} value={s.draft.baseRoleId} onChange={baseRoleId => set({ baseRoleId })} /></Field>
      <Field label="Role given to every booster"><RoleSelect assignable optional="None" roles={data.meta.roles} value={s.draft.awardRoleId} onChange={awardRoleId => set({ awardRoleId })} /></Field>
    </div>
    <Field label="Role limit" hint="0 = unlimited"><Num wide value={s.draft.limit} min={0} max={50} onChange={limit => set({ limit })} /></Field>
    <Field label="Blocked words in role names"><LineList value={s.draft.blockedWords} max={50} itemMax={32} onChange={blockedWords => set({ blockedWords })} /></Field>
  </Form>
}

/* ---------------- Giveaways ---------------- */
export function Giveaways({ guildId }: { guildId: string }) {
  const { data, error, reload, save, act } = useSection<Data>(guildId, "levels")
  if (!data) return <Loading error={error} retry={reload} />
  return <Page title="Giveaways" hint="Start and end giveaways, and keep people out of them.">
    <Create data={data} act={act} />
    <Card title={`Active giveaways (${data.giveaways.length})`}>
      {data.giveaways.length === 0 && <p className="text-sm text-white/50">No active giveaways.</p>}
      {data.giveaways.map(g => <div key={g.messageId} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[.06] p-3">
        <div className="min-w-0"><p className="truncate text-sm font-medium">{g.prize}</p><p className="text-xs text-white/45"># {nameOf(data.meta.all, g.channelId)} · {g.winners} winner{g.winners === 1 ? "" : "s"} · ends {g.paused ? "(paused)" : ago(g.endTime)}</p></div>
        <ActionButton confirm="End this giveaway now and pick the winners?" run={() => act("giveawayEnd", { messageId: g.messageId })}>End now</ActionButton>
      </div>)}
    </Card>
    <Blacklist data={data} save={save} />
  </Page>
}

function Create({ data, act }: { data: Data; act: ActFn }) {
  const [channelId, setChannel] = useState<string | null>(null)
  const [prize, setPrize] = useState("")
  const [minutes, setMinutes] = useState(60)
  const [winners, setWinners] = useState(1)
  const [msg, setMsg] = useState<string | null>(null)
  return <Card title="Start a giveaway" hint="Members enter by reacting with 🎉.">
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Channel"><ChannelSelect channels={data.meta.channels} value={channelId} onChange={setChannel} /></Field>
      <Field label="Prize"><Text value={prize} max={256} onChange={setPrize} /></Field>
      <Field label="Duration (minutes, up to 1440)"><Num wide value={minutes} min={1} max={1440} onChange={setMinutes} /></Field>
      <Field label="Winners"><Num wide value={winners} min={1} max={20} onChange={setWinners} /></Field>
    </div>
    <button type="button" className={btnPrimary} disabled={!channelId || !prize.trim()} onClick={async () => {
      const err = await act("giveawayCreate", { channelId, prize, minutes, winners }); setMsg(err); if (!err) setPrize("")
    }}>Start giveaway</button>
    {msg && <p className="text-sm text-rose-300">{msg}</p>}
  </Card>
}

function Blacklist({ data, save }: { data: Data; save: SaveFn }) {
  const s = useDraft(data.settings.giveaway, v => save({ giveaway: v }))
  return <Form title="Giveaway blacklist" hint="These members and roles can't enter giveaways." state={s}>
    <Field label="Roles"><MultiPick options={rolePick(data.meta)} value={s.draft.roles} max={50} empty="No roles." onChange={roles => s.set(x => ({ ...x, roles }))} /></Field>
    <Field label="Users" hint="IDs, up to 100"><IdList value={s.draft.users} max={100} onChange={users => s.set(x => ({ ...x, users }))} /></Field>
  </Form>
}
