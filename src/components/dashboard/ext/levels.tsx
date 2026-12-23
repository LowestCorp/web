"use client"

import { useState } from "react"
import { Plus, Trash2 } from "lucide-react"
import {
  ActionButton, Card, ChannelSelect, Field, Form, LineList, Loading, MultiPick, Num, Page, RoleSelect, Row, Select, Switch,
  btn, btnPrimary, chanPick, input, nameOf, rolePick, useDraft, useSection, useErrorText, type Base,
} from "./ui"
import { useMessages } from "@/components/site/locale"
import { extMessages } from "@/lib/i18n/areas/ext"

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
}
type RR = { messageId: string; channelId: string | null; mode: "normal" | "unique" | "verify" | "drop"; requiredRoleId: string | null; roles: { emoji: string; roleId: string }[] }
type Data = Base & {
  settings: Settings; reactionRoles: RR[]
}
type SaveFn = (c: unknown) => Promise<string | null>
type ActFn = (a: string, b?: unknown) => Promise<string | null>

/* ---------------- XP, rewards ---------------- */
export function LevelsXp({ guildId }: { guildId: string }) {
  const { data, error, reload, save } = useSection<Data>(guildId, "levels")
  const t = useMessages(extMessages)
  if (!data) return <Loading error={error} retry={reload} />
  return <Page title={t("xp.title")} hint={t("xp.hint")}>
    <XpForm data={data} save={save} />
    <Rewards data={data} save={save} />
    <Multipliers data={data} save={save} />
    <Ignored data={data} save={save} />
  </Page>
}

function XpForm({ data, save }: { data: Data; save: SaveFn }) {
  const t = useMessages(extMessages)
  const s = useDraft(data.settings.xp, v => save({ xp: v }))
  const set = (p: Partial<Settings["xp"]>) => s.set(x => ({ ...x, ...p }))
  return <Form title={t("xp.rate")} state={s}>
    <div className="grid min-w-0 gap-5">
      <Field label={t("xp.min")}><Num wide value={s.draft.minXp} min={1} max={1000} onChange={minXp => set({ minXp })} /></Field>
      <Field label={t("xp.max")}><Num wide value={s.draft.maxXp} min={1} max={1000} onChange={maxXp => set({ maxXp })} /></Field>
      <Field label={t("xp.cooldown")}><Num wide value={s.draft.cooldown} min={0} max={3600} onChange={cooldown => set({ cooldown })} /></Field>
    </div>
    <div className="grid min-w-0 gap-5">
      <Field label={t("xp.announce")}><Select value={s.draft.announce} onChange={announce => set({ announce })} options={[{ id: "channel", label: t("xp.inChannel") }, { id: "dm", label: t("xp.dm") }, { id: "off", label: t("off") }]} /></Field>
      <Field label={t("xp.rewardRoles")}><Select value={s.draft.rewardMode} onChange={rewardMode => set({ rewardMode })} options={[{ id: "stack", label: t("xp.stack") }, { id: "replace", label: t("xp.replace") }]} /></Field>
    </div>
  </Form>
}

function Rewards({ data, save }: { data: Data; save: SaveFn }) {
  const t = useMessages(extMessages)
  const s = useDraft(data.settings.rewards, v => save({ rewards: v }))
  return <Form title={t("rewards.title")} hint={t("rewards.hint")} state={s}>
    {s.draft.map((r, i) => <div key={i} className="flex flex-wrap items-center gap-3">
      <span className="text-sm text-white/60">{t("rewards.level")}</span>
      <Num value={r.level} min={1} max={1000} onChange={level => s.set(x => x.map((y, j) => (j === i ? { ...y, level } : y)))} />
      <div className="min-w-48 flex-1"><RoleSelect assignable roles={data.meta.roles} value={r.roleId || null} onChange={roleId => s.set(x => x.map((y, j) => (j === i ? { ...y, roleId: roleId ?? "" } : y)))} /></div>
      <button type="button" className={btn} aria-label={t("remove")} onClick={() => s.set(x => x.filter((_, j) => j !== i))}><Trash2 size={14} /></button>
    </div>)}
    {s.draft.length === 0 && <p className="text-sm text-white/50">{t("rewards.empty")}</p>}
    {s.draft.length < 50 && <button type="button" className={btn} onClick={() => s.set(x => [...x, { level: (x.at(-1)?.level ?? 0) + 5, roleId: data.meta.roles.find(r => r.give)?.id ?? "" }])}><Plus size={14} />{t("rewards.add")}</button>}
  </Form>
}

function Multipliers({ data, save }: { data: Data; save: SaveFn }) {
  const t = useMessages(extMessages)
  const s = useDraft({ multipliers: data.settings.multipliers, event: data.settings.event }, v => save(v))
  const until = s.draft.event.until ? s.draft.event.until.slice(0, 10) : ""
  return <Form title={t("mult.title")} hint={t("mult.hint")} state={s}>
    {s.draft.multipliers.map((m, i) => <div key={i} className="flex flex-wrap items-center gap-3">
      <div className="w-32"><Select value={m.type} onChange={type => s.set(x => ({ ...x, multipliers: x.multipliers.map((y, j) => (j === i ? { type, id: "", value: y.value } : y)) }))} options={[{ id: "role", label: t("role") }, { id: "channel", label: t("channel") }]} /></div>
      <div className="min-w-48 flex-1">
        {m.type === "role"
          ? <RoleSelect roles={data.meta.roles} value={m.id || null} onChange={id => s.set(x => ({ ...x, multipliers: x.multipliers.map((y, j) => (j === i ? { ...y, id: id ?? "" } : y)) }))} />
          : <ChannelSelect channels={data.meta.all} prefix="" value={m.id || null} onChange={id => s.set(x => ({ ...x, multipliers: x.multipliers.map((y, j) => (j === i ? { ...y, id: id ?? "" } : y)) }))} />}
      </div>
      <span className="text-sm text-white/60">×</span>
      <input type="number" className={`${input} w-24 text-center`} min={0.1} max={10} step={0.1} value={m.value} onChange={e => s.set(x => ({ ...x, multipliers: x.multipliers.map((y, j) => (j === i ? { ...y, value: Math.max(0.1, Math.min(10, Number(e.target.value) || 1)) } : y)) }))} />
      <button type="button" className={btn} aria-label={t("remove")} onClick={() => s.set(x => ({ ...x, multipliers: x.multipliers.filter((_, j) => j !== i) }))}><Trash2 size={14} /></button>
    </div>)}
    {s.draft.multipliers.length < 25 && <button type="button" className={btn} onClick={() => s.set(x => ({ ...x, multipliers: [...x.multipliers, { type: "role", id: "", value: 2 }] }))}><Plus size={14} />{t("mult.add")}</button>}
    <div className="grid min-w-0 gap-5">
      <Field label={t("mult.event")}><input type="number" className={`${input} w-28 text-center`} min={1} max={10} step={0.5} value={s.draft.event.value} onChange={e => s.set(x => ({ ...x, event: { ...x.event, value: Math.max(1, Math.min(10, Number(e.target.value) || 1)) } }))} /></Field>
      <Field label={t("mult.ends")} hint={t("mult.endsHint")}><input type="date" className={input} value={until} min={new Date().toISOString().slice(0, 10)} onChange={e => s.set(x => ({ ...x, event: { ...x.event, until: e.target.value ? new Date(`${e.target.value}T23:59:00Z`).toISOString() : null } }))} /></Field>
    </div>
  </Form>
}

function Ignored({ data, save }: { data: Data; save: SaveFn }) {
  const t = useMessages(extMessages)
  const s = useDraft({ ignoredChannels: data.settings.ignoredChannels, ignoredRoles: data.settings.ignoredRoles }, v => save(v))
  return <Form title={t("noxp.title")} state={s}>
    <div className="grid min-w-0 gap-4">
      <Field label={t("channels")}><MultiPick channels options={chanPick(data.meta.all)} value={s.draft.ignoredChannels} max={100} empty={t("noChannels")} onChange={ignoredChannels => s.set(x => ({ ...x, ignoredChannels }))} /></Field>
      <Field label={t("roles")}><MultiPick options={rolePick(data.meta)} value={s.draft.ignoredRoles} max={50} empty={t("noRoles")} onChange={ignoredRoles => s.set(x => ({ ...x, ignoredRoles }))} /></Field>
    </div>
  </Form>
}

/* ---------------- Roles ---------------- */
export function LevelsRoles({ guildId, reactions, boosters }: { guildId: string; reactions?: boolean; boosters?: boolean }) {
  const { data, error, reload, save, act } = useSection<Data>(guildId, "levels")
  const t = useMessages(extMessages)
  if (!data) return <Loading error={error} retry={reload} />
  if (boosters) return <Page title={t("boosters.title")} hint={t("boosters.hint")}><Booster data={data} save={save} /></Page>
  if (reactions) return <Page title={t("rr.title")} hint={t("rr.hint")}>
    <ReactionRoles data={data} act={act} />
  </Page>
  return <Page title={t("roletools.title")} hint={t("roletools.hint")}>
    <Auto data={data} save={save} />
  </Page>
}

function ReactionRoles({ data, act }: { data: Data; act: ActFn }) {
  const t = useMessages(extMessages)
  return <Card title={t("rr.card")} hint={t("rr.cardHint")}>
    {data.reactionRoles.length === 0 && <p className="text-sm text-white/50">{t("rr.empty")}</p>}
    {data.reactionRoles.map(r => <RRItem key={r.messageId} rr={r} data={data} act={act} />)}
  </Card>
}

function RRItem({ rr, data, act }: { rr: RR; data: Data; act: ActFn }) {
  const [mode, setMode] = useState(rr.mode)
  const [req, setReq] = useState<string | null>(rr.requiredRoleId)
  const [msg, setMsg] = useState<string | null>(null)
  const t = useMessages(extMessages)
  const errorText = useErrorText()
  return <div className="space-y-3 rounded-xl border border-white/[.06] p-4">
    <p className="text-sm font-medium">{t("message")} <span className="font-mono text-white/60">{rr.messageId}</span>{rr.channelId ? ` · #${nameOf(data.meta.all, rr.channelId)}` : ""}</p>
    <div className="flex flex-wrap gap-2">
      {rr.roles.map(x => <span key={x.emoji + x.roleId} className="inline-flex items-center gap-2 rounded-lg bg-white/[.05] px-2.5 py-1 text-sm">
        {x.emoji} @{nameOf(data.meta.roles, x.roleId)}
        <ActionButton danger icon="delete" confirm={t("rr.confirm")} run={() => act("reactionRoleRemove", { messageId: rr.messageId, emoji: x.emoji })}>{""}</ActionButton>
      </span>)}
    </div>
    <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
      <Field label={t("rr.mode")}><Select value={mode} onChange={setMode} options={[{ id: "normal", label: t("rr.normal") }, { id: "unique", label: t("rr.unique") }, { id: "verify", label: t("rr.verify") }, { id: "drop", label: t("rr.drop") }]} /></Field>
      <Field label={t("rr.required")}><RoleSelect optional={t("rr.nobody")} roles={data.meta.roles} value={req} onChange={setReq} /></Field>
      <button type="button" className={btnPrimary} disabled={mode === rr.mode && req === rr.requiredRoleId} onClick={async () => setMsg(await act("reactionRoleMode", { messageId: rr.messageId, mode, requiredRoleId: req }))}>{t("save")}</button>
    </div>
    {msg && <p className="text-sm text-rose-300">{errorText(msg)}</p>}
  </div>
}

function Auto({ data, save }: { data: Data; save: SaveFn }) {
  const t = useMessages(extMessages)
  const s = useDraft({ autorole: data.settings.autorole, restore: data.settings.restore }, v => save(v))
  return <Form title={t("auto.title")} hint={t("auto.hint")} state={s}>
    <Field label={t("auto.delay")}><Num wide value={s.draft.autorole.delay} min={0} max={86400} onChange={delay => s.set(x => ({ ...x, autorole: { ...x.autorole, delay } }))} /></Field>
    <Row title={t("auto.screening")} hint={t("auto.screeningHint")}><Switch label={t("auto.screeningLabel")} checked={s.draft.autorole.waitScreening} onChange={waitScreening => s.set(x => ({ ...x, autorole: { ...x.autorole, waitScreening } }))} /></Row>
    <Row title={t("auto.rejoin")} hint={t("auto.rejoinHint")}><Switch label={t("auto.restoreLabel")} checked={s.draft.restore.auto} onChange={auto => s.set(x => ({ ...x, restore: { auto } }))} /></Row>
  </Form>
}

function Booster({ data, save }: { data: Data; save: SaveFn }) {
  const t = useMessages(extMessages)
  const s = useDraft(data.settings.booster, v => save({ booster: v }))
  const set = (p: Partial<Settings["booster"]>) => s.set(x => ({ ...x, ...p }))
  return <Form title={t("booster.title")} hint={t("booster.hint")} state={s}>
    <Row title={t("enabled")}><Switch label={t("booster.title")} checked={s.draft.enabled} onChange={enabled => set({ enabled })} /></Row>
    <div className="grid min-w-0 gap-5">
      <Field label={t("booster.under")}><RoleSelect assignable optional={t("default")} roles={data.meta.roles} value={s.draft.baseRoleId} onChange={baseRoleId => set({ baseRoleId })} /></Field>
      <Field label={t("booster.every")}><RoleSelect assignable optional={t("none")} roles={data.meta.roles} value={s.draft.awardRoleId} onChange={awardRoleId => set({ awardRoleId })} /></Field>
    </div>
    <Field label={t("booster.limit")} hint={t("booster.limitHint")}><Num wide value={s.draft.limit} min={0} max={250} onChange={limit => set({ limit })} /></Field>
    <Field label={t("booster.words")}><LineList value={s.draft.blockedWords} max={50} itemMax={32} onChange={blockedWords => set({ blockedWords })} /></Field>
  </Form>
}
