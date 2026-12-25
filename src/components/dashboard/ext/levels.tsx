"use client"

import { useState } from "react"
import { Plus, Trash2 } from "lucide-react"
import {
  ChannelSelect, Field, Form, Loading, MultiPick, Num, Page, RoleSelect, Row, Select, Switch,
  btn, chanPick, input, rolePick, useDraft, useSection, type Base,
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
  restore: { auto: boolean }
}
type Data = Base & { settings: Settings }
type SaveFn = (c: unknown) => Promise<string | null>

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

/* ---------------- Role restore ---------------- */
export function LevelsRoles({ guildId }: { guildId: string }) {
  const { data, error, reload, save } = useSection<Data>(guildId, "levels")
  const t = useMessages(extMessages)
  if (!data) return <Loading error={error} retry={reload} />
  return <Page title={t("roletools.title")} hint={t("roletools.hint")}>
    <Auto data={data} save={save} />
  </Page>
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
