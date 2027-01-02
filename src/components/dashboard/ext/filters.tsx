"use client"

import { useState } from "react"
import { Trash2 } from "lucide-react"
import {
  ActionButton, Card, ChannelSelect, Field, Form, LineList, Loading, MultiPick, Notice, Num, Page, Row, Select, Switch, Text,
  btn, chanPick, rolePick, useDraft, useSection, type Base,
} from "./ui"
import { useMessages } from "@/components/site/locale"
import { extMessages } from "@/lib/i18n/areas/ext"
import { extSystemsMessages, type ExtSystemsKey } from "@/lib/i18n/areas/ext-systems"

type ChannelRule = { channelId: string; enabled: boolean; threshold: number | null; action: string | null; length: string }
type Filter = {
  type: string; label: string; enabled: boolean; action: string; actions: string[]; length: string; threshold: number | null; window: number
  exemptRoles: string[]; exemptChannels: string[]; allowed: string[]; channels: ChannelRule[]
}
type Kind = "words" | "allowed" | "regex"
type Data = Base & {
  filters: Filter[]
  exempt: { roles: string[]; channels: string[] }
  words: Record<Kind, string[]> & { rule: string | null }
  points: { source: "filters" | "all"; values: string; expiry: string; deleted: number; tellNext: boolean; steps: string; limit: number }
  snipe: string[]; snipeTypes: string[]
  names: { enabled: boolean; canManage: boolean }
  automod: {
    enabled: boolean; action: string; length: string; points: number; dm: string; notice: string; actions: string[]
    rules: { ruleId: string; name: string | null; action: string; length: string }[]
    available: { id: string; name: string }[] | null
  }
  channels: { id: string; name: string }[]
}
type Save = (changes: unknown) => Promise<string | null>
type Act = (action: string, body?: unknown) => Promise<string | null>

const TIMED = ["timeout", "mute", "jail", "ban"]
const options = (list: string[]) => list.map(id => ({ id, label: id }))

export function ChatFilters({ guildId }: { guildId: string }) {
  const { data, error, reload, save, act } = useSection<Data>(guildId, "chatfilters")
  const t = useMessages(extSystemsMessages)
  if (!data) return <Loading error={error} retry={reload} />
  return <Page title={t("filters.title")} hint={t("filters.hint")}>
    <Card>
      {data.filters.map(f => <details key={f.type} className="rounded-2xl border border-line bg-white/[.025] p-4">
        <summary className="flex cursor-pointer items-center justify-between gap-3 text-sm font-medium">{f.label}<span className={f.enabled ? "text-emerald-300" : "text-white/40"}>{t(f.enabled ? "filters.on" : "filters.off")}</span></summary>
        <div className="mt-4 space-y-4">
          <FilterForm filter={f} data={data} save={save} />
          <ChannelRules filter={f} data={data} act={act} />
        </div>
      </details>)}
    </Card>
    <Exempt data={data} save={save} />
    <Words data={data} act={act} />
    <Points data={data} save={save} />
    <Snipe data={data} save={save} />
    <Names data={data} save={save} act={act} />
    <AutoMod data={data} save={save} act={act} />
  </Page>
}

function FilterForm({ filter, data, save }: { filter: Filter; data: Data; save: Save }) {
  const t = useMessages(extSystemsMessages)
  const tc = useMessages(extMessages)
  const { type, label, enabled, action, length, threshold, window, exemptRoles, exemptChannels, allowed } = filter
  const source = { enabled, action, length, threshold, window, exemptRoles, exemptChannels, allowed }
  const s = useDraft(source, v => save({ filter: {
    type, enabled: v.enabled, action: v.action, exemptRoles: v.exemptRoles,
    ...(type === "spam" ? { window: v.window } : { length: v.length }),
    ...(v.threshold === null ? {} : { threshold: v.threshold }),
    ...(type === "links" ? { allowed: v.allowed } : { exemptChannels: v.exemptChannels }),
  } }))
  const set = (p: Partial<typeof source>) => s.set(x => ({ ...x, ...p }))
  return <Form state={s}>
    <Row title={t("filters.enabled")}><Switch label={label} checked={s.draft.enabled} onChange={enabled => set({ enabled })} /></Row>
    <Field label={t("filters.action")}><Select value={s.draft.action} onChange={action => set({ action })} options={options(filter.actions)} /></Field>
    {TIMED.includes(s.draft.action) && <Field label={t("length")} hint={t("lengthHint")}><Text max={20} value={s.draft.length} onChange={length => set({ length })} /></Field>}
    {s.draft.threshold !== null && <Field label={t("filters.threshold")}><Num wide value={s.draft.threshold} min={1} max={1000} onChange={threshold => set({ threshold })} /></Field>}
    {type === "spam" && <Field label={t("filters.window")}><Num wide value={s.draft.window} min={1} max={60} onChange={window => set({ window })} /></Field>}
    <Field label={t("filters.exemptRoles")}><MultiPick options={rolePick(data.meta)} value={s.draft.exemptRoles} max={20} empty={tc("noRoles")} onChange={exemptRoles => set({ exemptRoles })} /></Field>
    {type === "links"
      ? <Field label={t("filters.allowed")}><LineList value={s.draft.allowed} max={100} itemMax={100} onChange={allowed => set({ allowed })} /></Field>
      : <Field label={t("filters.exemptChannels")}><MultiPick channels options={chanPick(data.channels)} value={s.draft.exemptChannels} max={20} empty={tc("noChannels")} onChange={exemptChannels => set({ exemptChannels })} /></Field>}
  </Form>
}

function ChannelRules({ filter, data, act }: { filter: Filter; data: Data; act: Act }) {
  const t = useMessages(extSystemsMessages)
  const tc = useMessages(extMessages)
  const [channelId, setChannel] = useState<string | null>(null)
  const [enabled, setEnabled] = useState(true)
  const [action, setAction] = useState("")
  const [length, setLength] = useState("")
  const name = (id: string) => data.channels.find(c => c.id === id)?.name ?? id
  return <details className="rounded-lg border border-white/[.06] p-3">
    <summary className="cursor-pointer text-sm">{t("filters.channelRules")} ({filter.channels.length})</summary>
    <div className="mt-3 space-y-3">
      {filter.channels.map(c => <Row key={c.channelId} title={`# ${name(c.channelId)}`} hint={[t(c.enabled ? "filters.on" : "filters.off"), c.action, c.length, c.threshold].filter(Boolean).join(" · ")}>
        <ActionButton danger icon="delete" run={() => act("channelClear", { type: filter.type, channelId: c.channelId })}>{tc("remove")}</ActionButton>
      </Row>)}
      <ChannelSelect channels={data.channels} value={channelId} onChange={setChannel} />
      <Row title={t("filters.enabled")}><Switch label={t("filters.enabled")} checked={enabled} onChange={setEnabled} /></Row>
      <Select value={action} onChange={setAction} options={[{ id: "", label: t("filters.sameAction") }, ...options(filter.actions)]} />
      {TIMED.includes(action) && <Text max={20} value={length} onChange={setLength} placeholder="15m, 1d" />}
      {channelId && <ActionButton icon="add" run={async () => {
        const err = await act("channelSave", { type: filter.type, channelId, enabled, ...(action ? { action, length } : {}) })
        if (!err) setChannel(null)
        return err
      }}>{t("filters.addChannel")}</ActionButton>}
    </div>
  </details>
}

function Exempt({ data, save }: { data: Data; save: Save }) {
  const t = useMessages(extSystemsMessages)
  const tc = useMessages(extMessages)
  const s = useDraft(data.exempt, exempt => save({ exempt }))
  return <Form title={t("filters.global")} state={s}>
    <Field label={tc("roles")}><MultiPick options={rolePick(data.meta)} value={s.draft.roles} max={30} empty={tc("noRoles")} onChange={roles => s.set(x => ({ ...x, roles }))} /></Field>
    <Field label={tc("channels")}><MultiPick channels options={chanPick(data.channels)} value={s.draft.channels} max={50} empty={tc("noChannels")} onChange={channels => s.set(x => ({ ...x, channels }))} /></Field>
  </Form>
}

function Words({ data, act }: { data: Data; act: Act }) {
  const t = useMessages(extSystemsMessages)
  return <Card title={t("filters.words")} hint={data.words.rule ? t("filters.wordsRule", { name: data.words.rule }) : t("filters.wordsOwn")}>
    {(["words", "allowed", "regex"] as Kind[]).map(kind => <WordList key={kind} kind={kind} words={data.words[kind]} act={act} />)}
    <div className="flex flex-wrap gap-3">
      <ActionButton danger confirm={t("filters.resetConfirm")} run={() => act("wordReset", { confirmed: true })}>{t("filters.reset")}</ActionButton>
      {data.words.rule && <ActionButton run={() => act("wordMigrate")}>{t("filters.migrate")}</ActionButton>}
    </div>
  </Card>
}

function WordList({ kind, words, act }: { kind: Kind; words: string[]; act: Act }) {
  const t = useMessages(extSystemsMessages)
  const [value, setValue] = useState("")
  return <details className="rounded-lg border border-white/[.06] p-3">
    <summary className="cursor-pointer text-sm">{t(`filters.words.${kind}` as ExtSystemsKey)} ({words.length})</summary>
    <div className="mt-3 space-y-3">
      <div className="flex max-h-48 flex-wrap gap-2 overflow-y-auto">
        {words.map(w => <button key={w} type="button" className={btn} onClick={() => { void act("word", { kind, value: w, add: false }) }}><span className="break-all">{w}</span><Trash2 size={12} /></button>)}
      </div>
      <Text value={value} max={kind === "regex" ? 80 : 60} onChange={setValue} mono={kind === "regex"} />
      {value.trim() && <ActionButton icon="add" run={async () => {
        const err = await act("word", { kind, value, add: true })
        if (!err) setValue("")
        return err
      }}>{t("add")}</ActionButton>}
    </div>
  </details>
}

function Points({ data, save }: { data: Data; save: Save }) {
  const t = useMessages(extSystemsMessages)
  const s = useDraft(data.points, points => save({ points }))
  const set = (p: Partial<Data["points"]>) => s.set(x => ({ ...x, ...p }))
  return <Form title={t("filters.points")} state={s}>
    <Field label={t("filters.source")}><Select value={s.draft.source} onChange={source => set({ source })} options={[{ id: "filters", label: t("filters.sourceFilters") }, { id: "all", label: t("filters.sourceAll") }]} /></Field>
    <Field label={t("filters.values")}><Text area max={1000} mono value={s.draft.values} onChange={values => set({ values })} /></Field>
    <Field label={t("filters.steps")}><Text area max={2000} mono value={s.draft.steps} onChange={steps => set({ steps })} /></Field>
    <Field label={t("filters.limit")}><Num wide value={s.draft.limit} min={5} max={100} onChange={limit => set({ limit })} /></Field>
    <Field label={t("filters.expiry")}><Text max={20} value={s.draft.expiry} onChange={expiry => set({ expiry })} /></Field>
    <Field label={t("filters.deleted")}><Num wide value={s.draft.deleted} min={0} max={25} onChange={deleted => set({ deleted })} /></Field>
    <Row title={t("filters.tellNext")}><Switch label={t("filters.tellNext")} checked={s.draft.tellNext} onChange={tellNext => set({ tellNext })} /></Row>
  </Form>
}

function Snipe({ data, save }: { data: Data; save: Save }) {
  const t = useMessages(extSystemsMessages)
  const s = useDraft(data.snipe, snipe => save({ snipe }))
  return <Form title={t("filters.snipe")} state={s}>
    <div className="flex flex-wrap gap-4">
      {data.snipeTypes.map(type => <label key={type} className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={s.draft.includes(type)} onChange={e => s.set(x => (e.target.checked ? [...x, type] : x.filter(v => v !== type)))} />{type}
      </label>)}
    </div>
  </Form>
}

function Names({ data, save, act }: { data: Data; save: Save; act: Act }) {
  const t = useMessages(extSystemsMessages)
  if (!data.names.canManage) return null
  return <Card title={t("filters.names")} hint={t("filters.namesHint")}>
    <Row title={t("filters.enabled")}><Switch label={t("filters.names")} checked={data.names.enabled} onChange={enabled => { void save({ names: { enabled } }) }} /></Row>
    <ActionButton run={() => act("namesCleanup")}>{t("filters.cleanup")}</ActionButton>
  </Card>
}

function AutoMod({ data, save, act }: { data: Data; save: Save; act: Act }) {
  const t = useMessages(extSystemsMessages)
  const tc = useMessages(extMessages)
  const a = data.automod
  const s = useDraft({ enabled: a.enabled, action: a.action, length: a.length, points: a.points, dm: a.dm, notice: a.notice }, automod => save({ automod }))
  const [ruleId, setRule] = useState("")
  const [action, setAction] = useState("warn")
  const [length, setLength] = useState("")
  return <>
    <Form title={t("filters.automod")} state={s}>
      <Row title={t("filters.enabled")}><Switch label={t("filters.automod")} checked={s.draft.enabled} onChange={enabled => s.set(x => ({ ...x, enabled }))} /></Row>
      <Field label={t("filters.automodDefault")}><Select value={s.draft.action} onChange={action => s.set(x => ({ ...x, action }))} options={options(a.actions)} /></Field>
      {TIMED.includes(s.draft.action) && <Field label={t("length")} hint={t("lengthHint")}><Text max={20} value={s.draft.length} onChange={length => s.set(x => ({ ...x, length }))} /></Field>}
      <Field label={t("filters.automodPoints")}><Num wide value={s.draft.points} min={0} max={25} onChange={points => s.set(x => ({ ...x, points }))} /></Field>
      <Field label={t("filters.dm")}><Text area max={4000} value={s.draft.dm} onChange={dm => s.set(x => ({ ...x, dm }))} /></Field>
      <Field label={t("filters.notice")}><Text area max={4000} value={s.draft.notice} onChange={notice => s.set(x => ({ ...x, notice }))} /></Field>
    </Form>
    <Card title={t("filters.rules")}>
      {a.rules.map(r => <Row key={r.ruleId} title={r.name ?? r.ruleId} hint={[r.action, r.length].filter(Boolean).join(" · ")}>
        <ActionButton danger icon="delete" run={() => act("ruleRemove", { ruleId: r.ruleId })}>{tc("remove")}</ActionButton>
      </Row>)}
      {!a.available ? <Notice>{t("filters.noRules")}</Notice> : <>
        <Select value={ruleId} onChange={setRule} options={[{ id: "", label: t("filters.rule") }, ...a.available.map(r => ({ id: r.id, label: r.name }))]} />
        <Select value={action} onChange={setAction} options={options(a.actions)} />
        {TIMED.includes(action) && <Text max={20} value={length} onChange={setLength} placeholder="15m, 1d" />}
        {ruleId && <ActionButton icon="add" run={() => act("ruleSave", { ruleId, action, length })}>{t("filters.addRule")}</ActionButton>}
      </>}
    </Card>
  </>
}
