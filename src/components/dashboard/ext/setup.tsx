"use client"

import { useState } from "react"
import { Plus, Trash2 } from "lucide-react"
import {
  ActionButton, Card, ChannelSelect, Field, Form, IdList, LineList, Loading, MultiPick, Notice, Num, Page, RoleSelect, Row, Select, Switch, Text,
  ago, btn, btnPrimary, chanPick, input, nameOf, rolePick, useDraft, useSection, useErrorText, type Base, type Meta,
} from "./ui"
import { useLocale, useMessages } from "@/components/site/locale"
import { extMessages } from "@/lib/i18n/areas/ext"
import { extSetupMessages, type ExtSetupKey } from "@/lib/i18n/areas/extSetup"

type Access = { kind: "command" | "module"; target: string; disabled: boolean; allowRoles: string[]; denyRoles: string[]; allowChannels: string[]; denyChannels: string[] }
type Filter = { enabled?: boolean; punish?: number; list?: string[]; whitelist?: string[]; limit?: number; percent?: number; min?: number; count?: number; seconds?: number; exemptRoles?: string[]; exemptChannels?: string[] }
type Settings = {
  settings: { deleteInvoker: boolean; quietDenied: boolean }
  staffRoles: string[]
  aliases: { alias: string; command: string }[]
  ignore: { channels: string[]; users: string[]; roles: string[] }
  disabled: { channelId: string; all: boolean; commands: string[] }[]
  access: Access[]
  filters: Record<string, Filter & { roles?: string[]; channels?: string[] }>
  honeypots: { channelId: string; action: "ban" | "kick" | "timeout" | "delete" }[]
  imageOnly: { channelId: string; captions: boolean }[]
  pins: { archiveChannel: string | null; auto: boolean }
  badge: { roleId: string | null; channelId: string | null; message: string }
}
type Data = Base & {
  settings: Settings; filterIds: string[]; commands: string[]
  sticky: { channelId: string; text: string }[]
  pagination: { name: string; pages: string[] }[]
  autoresponderExtras: { trigger: string; addRoles: string[]; removeRoles: string[]; channels: string[] }[]
  backups: { name: string; by: string | null; createdAt: string }[]; maxBackups: number
}
type SaveFn = (c: unknown) => Promise<string | null>
type ActFn = (a: string, b?: unknown) => Promise<string | null>

function useSetup(guildId: string) { return useSection<Data>(guildId, "setup") }
const remove = <T,>(list: T[], i: number) => list.filter((_, j) => j !== i)
const patchAt = <T,>(list: T[], i: number, p: Partial<T>) => list.map((x, j) => (j === i ? { ...x, ...p } : x))

/* ---------------- Access ---------------- */
export function SetupAccess({ guildId, aliases }: { guildId: string; aliases?: boolean }) {
  const { data, error, reload, save } = useSetup(guildId)
  const t = useMessages(extSetupMessages)
  if (!data) return <Loading error={error} retry={reload} />
  if (aliases) return <Page title={t("aliases.page")} hint={t("aliases.pageHint")}>
    <Aliases data={data} save={save} />
  </Page>
  return <Page title={t("access.title")} hint={t("access.hint")}>
    <General data={data} save={save} />
    <AccessRules data={data} save={save} />
    <Ignore data={data} save={save} />
    <Disabled data={data} save={save} />
  </Page>
}

export function StaffRoles({ guildId }: { guildId: string }) {
  const { data, error, reload, save } = useSetup(guildId)
  return data ? <General data={data} save={save} /> : <Loading error={error} retry={reload} />
}

function General({ data, save }: { data: Data; save: SaveFn }) {
  const t = useMessages(extSetupMessages)
  const tc = useMessages(extMessages)
  const s = useDraft({ settings: data.settings.settings, staffRoles: data.settings.staffRoles }, v => save(v))
  return <Form title={t("general.title")} state={s}>
    <Row title={t("general.delete")} hint={t("general.deleteHint")}><Switch label={t("general.delete")} checked={s.draft.settings.deleteInvoker} onChange={deleteInvoker => s.set(x => ({ ...x, settings: { ...x.settings, deleteInvoker } }))} /></Row>
    <Row title={t("general.quiet")} hint={t("general.quietHint")}><Switch label={t("general.quiet")} checked={s.draft.settings.quietDenied} onChange={quietDenied => s.set(x => ({ ...x, settings: { ...x.settings, quietDenied } }))} /></Row>
    <Field label={t("general.staff", { n: s.draft.staffRoles.length })} hint={t("general.staffHint")}>
      <MultiPick options={rolePick(data.meta)} value={s.draft.staffRoles} max={20} empty={tc("noRoles")} onChange={staffRoles => s.set(x => ({ ...x, staffRoles }))} />
    </Field>
  </Form>
}

function AccessRules({ data, save }: { data: Data; save: SaveFn }) {
  const t = useMessages(extSetupMessages)
  const tc = useMessages(extMessages)
  const s = useDraft(data.settings.access, v => save({ access: v }))
  const { meta } = data
  return <Form title={t("rules.title")} hint={t("rules.hint")} state={s}>
    <datalist id="cmd-list">{data.commands.map(c => <option key={c} value={c} />)}</datalist>
    {s.draft.length === 0 && <p className="text-sm text-white/50">{t("rules.empty")}</p>}
    {s.draft.map((r, i) => <details key={i} className="rounded-xl border border-white/[.06] p-4">
      <summary className="cursor-pointer text-sm font-medium">{t(r.kind === "module" ? "rules.module" : "rules.command")} · {r.target || t("rules.new")}{r.disabled ? t("rules.disabled") : ""}</summary>
      <div className="mt-4 space-y-4">
        <div className="grid min-w-0 gap-4">
          <Field label={t("rules.type")}><Select value={r.kind} onChange={kind => s.set(x => patchAt(x, i, { kind }))} options={[{ id: "command", label: t("rules.typeCommand") }, { id: "module", label: t("rules.typeModule") }]} /></Field>
          <Field label={tc("name")}><input list="cmd-list" className={`${input} font-mono`} value={r.target} maxLength={40} onChange={e => s.set(x => patchAt(x, i, { target: e.target.value.toLowerCase() }))} /></Field>
          <Field label={t("rules.everywhere")}><Switch label={t("rules.disabledLabel")} checked={r.disabled} onChange={disabled => s.set(x => patchAt(x, i, { disabled }))} /></Field>
        </div>
        <div className="grid min-w-0 gap-4">
          <Field label={t("rules.allowRoles")}><MultiPick options={rolePick(meta)} value={r.allowRoles} max={20} empty={tc("noRoles")} onChange={allowRoles => s.set(x => patchAt(x, i, { allowRoles }))} /></Field>
          <Field label={t("rules.denyRoles")}><MultiPick options={rolePick(meta)} value={r.denyRoles} max={20} empty={tc("noRoles")} onChange={denyRoles => s.set(x => patchAt(x, i, { denyRoles }))} /></Field>
          <Field label={t("rules.allowChannels")}><MultiPick channels options={chanPick(meta.all)} value={r.allowChannels} max={30} empty={tc("noChannels")} onChange={allowChannels => s.set(x => patchAt(x, i, { allowChannels }))} /></Field>
          <Field label={t("rules.denyChannels")}><MultiPick channels options={chanPick(meta.all)} value={r.denyChannels} max={30} empty={tc("noChannels")} onChange={denyChannels => s.set(x => patchAt(x, i, { denyChannels }))} /></Field>
        </div>
        <button type="button" className={btn} onClick={() => s.set(x => remove(x, i))}><Trash2 size={14} />{t("rules.remove")}</button>
      </div>
    </details>)}
    {s.draft.length < 100 && <button type="button" className={btn} onClick={() => s.set(x => [...x, { kind: "command", target: "", disabled: false, allowRoles: [], denyRoles: [], allowChannels: [], denyChannels: [] }])}><Plus size={14} />{t("rules.add")}</button>}
  </Form>
}

function Aliases({ data, save }: { data: Data; save: SaveFn }) {
  const t = useMessages(extSetupMessages)
  const tc = useMessages(extMessages)
  const s = useDraft(data.settings.aliases, v => save({ aliases: v }))
  return <Form title={t("aliases.title")} hint={t("aliases.hint")} state={s}>
    {s.draft.map((a, i) => <div key={i} className="flex flex-wrap items-center gap-3">
      <input className={`${input} w-36 font-mono`} placeholder={t("aliases.alias")} maxLength={32} value={a.alias} onChange={e => s.set(x => patchAt(x, i, { alias: e.target.value.toLowerCase() }))} />
      <input className={`${input} min-w-48 flex-1 font-mono`} placeholder={t("aliases.command")} maxLength={200} value={a.command} onChange={e => s.set(x => patchAt(x, i, { command: e.target.value }))} />
      <button type="button" className={btn} aria-label={tc("remove")} onClick={() => s.set(x => remove(x, i))}><Trash2 size={14} /></button>
    </div>)}
    {s.draft.length === 0 && <p className="text-sm text-white/50">{t("aliases.empty")}</p>}
    {s.draft.length < 50 && <button type="button" className={btn} onClick={() => s.set(x => [...x, { alias: "", command: "" }])}><Plus size={14} />{t("aliases.add")}</button>}
  </Form>
}

function Ignore({ data, save }: { data: Data; save: SaveFn }) {
  const t = useMessages(extSetupMessages)
  const tc = useMessages(extMessages)
  const s = useDraft(data.settings.ignore, v => save({ ignore: v }))
  return <Form title={t("ignore.title")} hint={t("ignore.hint")} state={s}>
    <Field label={tc("channels")}><MultiPick channels options={chanPick(data.meta.all)} value={s.draft.channels} max={100} empty={tc("noChannels")} onChange={channels => s.set(x => ({ ...x, channels }))} /></Field>
    <Field label={tc("roles")}><MultiPick options={rolePick(data.meta)} value={s.draft.roles} max={50} empty={tc("noRoles")} onChange={roles => s.set(x => ({ ...x, roles }))} /></Field>
    <Field label={tc("users")} hint={t("upTo100")}><IdList value={s.draft.users} max={100} onChange={users => s.set(x => ({ ...x, users }))} /></Field>
  </Form>
}

function Disabled({ data, save }: { data: Data; save: SaveFn }) {
  const t = useMessages(extSetupMessages)
  const tc = useMessages(extMessages)
  const s = useDraft(data.settings.disabled, v => save({ disabled: v }))
  return <Form title={t("disabled.title")} hint={t("disabled.hint")} state={s}>
    {s.draft.map((d, i) => <div key={i} className="space-y-3 rounded-xl border border-white/[.06] p-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-48 flex-1"><ChannelSelect channels={data.meta.all} value={d.channelId || null} onChange={channelId => s.set(x => patchAt(x, i, { channelId: channelId ?? "" }))} prefix="" /></div>
        <label className="flex items-center gap-2 text-sm"><Switch label={t("disabled.all")} checked={d.all} onChange={all => s.set(x => patchAt(x, i, { all }))} />{t("disabled.all")}</label>
        <button type="button" className={btn} aria-label={tc("remove")} onClick={() => s.set(x => remove(x, i))}><Trash2 size={14} /></button>
      </div>
      {!d.all && <LineList value={d.commands} max={100} itemMax={40} placeholder={t("disabled.placeholder")} onChange={commands => s.set(x => patchAt(x, i, { commands }))} />}
    </div>)}
    {s.draft.length === 0 && <p className="text-sm text-white/50">{t("disabled.empty")}</p>}
    {s.draft.length < 50 && <button type="button" className={btn} onClick={() => s.set(x => [...x, { channelId: data.meta.all[0]?.id ?? "", all: true, commands: [] }])}><Plus size={14} />{t("addChannel")}</button>}
  </Form>
}

/* ---------------- Filters ---------------- */
const FILTER_UI: Record<string, { label: ExtSetupKey; hint: ExtSetupKey; fields: ("list" | "whitelist" | "limit" | "percent" | "min" | "count" | "seconds")[]; names: Partial<Record<string, ExtSetupKey>> }> = {
  words: { label: "filter.words", hint: "filter.wordsHint", fields: ["list"], names: { list: "filter.blockedWords" } },
  links: { label: "filter.links", hint: "filter.linksHint", fields: ["whitelist"], names: { whitelist: "filter.domains" } },
  invites: { label: "filter.invites", hint: "filter.invitesHint", fields: [], names: {} },
  spam: { label: "filter.spam", hint: "filter.spamHint", fields: ["count", "seconds"], names: { count: "filter.messages", seconds: "filter.seconds" } },
  caps: { label: "filter.caps", hint: "filter.capsHint", fields: ["percent", "min"], names: { percent: "filter.percent", min: "filter.minLength" } },
  massmention: { label: "filter.massmention", hint: "filter.massmentionHint", fields: ["limit"], names: { limit: "filter.mentionsAllowed" } },
  spoilers: { label: "filter.spoilers", hint: "filter.spoilersHint", fields: ["limit"], names: { limit: "filter.spoilersAllowed" } },
  emoji: { label: "filter.emoji", hint: "filter.emojiHint", fields: ["limit"], names: { limit: "filter.emojisAllowed" } },
  regex: { label: "filter.regex", hint: "filter.regexHint", fields: ["list"], names: { list: "filter.patterns" } },
  musicfiles: { label: "filter.musicfiles", hint: "filter.musicfilesHint", fields: [], names: {} },
  scam: { label: "filter.scam", hint: "filter.scamHint", fields: [], names: {} },
}
// Same defaults the bot applies (core/filterScan.js).
const DEFAULT_NUM = { limit: 5, percent: 70, min: 10, count: 5, seconds: 6 }
const DEFAULT_LIMIT: Partial<Record<string, number>> = { spoilers: 3, emoji: 10 }

export function SetupFilters({ guildId }: { guildId: string }) {
  const { data, error, reload, save } = useSetup(guildId)
  if (!data) return <Loading error={error} retry={reload} />
  return <FiltersForm data={data} save={save} />
}

function FiltersForm({ data, save }: { data: Data; save: SaveFn }) {
  const t = useMessages(extSetupMessages)
  const tc = useMessages(extMessages)
  const normalized = Object.fromEntries(data.filterIds.map(id => {
    const f = data.settings.filters[id] ?? {}
    const ui = FILTER_UI[id]
    const out: Filter = { enabled: Boolean(f.enabled), punish: f.punish ?? 0, exemptRoles: f.exemptRoles ?? [], exemptChannels: f.exemptChannels ?? [] }
    for (const k of ui?.fields ?? []) {
      if (k === "list" || k === "whitelist") out[k] = f[k] ?? []
      else out[k] = f[k] ?? (k === "limit" ? DEFAULT_LIMIT[id] : undefined) ?? DEFAULT_NUM[k]
    }
    return [id, out]
  }))
  const exempt = { roles: data.settings.filters.exempt?.roles ?? [], channels: data.settings.filters.exempt?.channels ?? [] }
  const s = useDraft({ exempt, filters: normalized }, v => save({ filters: { exempt: v.exempt, ...v.filters } }))
  const setF = (id: string, p: Filter) => s.set(x => ({ ...x, filters: { ...x.filters, [id]: { ...x.filters[id], ...p } } }))
  return <Page title={t("filters.title")} hint={t("filters.hint")}>
    <Form title={t("filters.exempt")} state={s}>
      <div className="grid min-w-0 gap-4">
        <Field label={tc("roles")}><MultiPick options={rolePick(data.meta)} value={s.draft.exempt.roles} max={30} empty={tc("noRoles")} onChange={roles => s.set(x => ({ ...x, exempt: { ...x.exempt, roles } }))} /></Field>
        <Field label={tc("channels")}><MultiPick channels options={chanPick(data.meta.all)} value={s.draft.exempt.channels} max={50} empty={tc("noChannels")} onChange={channels => s.set(x => ({ ...x, exempt: { ...x.exempt, channels } }))} /></Field>
      </div>
      {data.filterIds.map(id => {
        const f = s.draft.filters[id]
        const ui = FILTER_UI[id] ?? { label: undefined, hint: undefined, fields: [], names: {} as Partial<Record<string, ExtSetupKey>> }
        const label = ui.label ? t(ui.label) : id
        const fieldName = (k: string) => { const name = ui.names[k]; return name ? t(name) : k }
        return <details key={id} className="rounded-xl border border-white/[.06] p-4">
          <summary className="flex cursor-pointer items-center justify-between gap-3 text-sm font-medium">{label}<span className={f.enabled ? "text-emerald-300" : "text-white/40"}>{tc(f.enabled ? "on" : "off")}</span></summary>
          <div className="mt-4 space-y-4">
            <Row title={tc("enabled")} hint={ui.hint && t(ui.hint)}><Switch label={label} checked={Boolean(f.enabled)} onChange={enabled => setF(id, { enabled })} /></Row>
            <Field label={t("filters.timeout")} hint={t("filters.timeoutHint")}><Num wide value={f.punish ?? 0} min={0} max={40320} onChange={punish => setF(id, { punish })} /></Field>
            {ui.fields.map(k => k === "list" || k === "whitelist"
              ? <Field key={k} label={fieldName(k)}><LineList value={f[k] ?? []} max={200} itemMax={100} onChange={v => setF(id, { [k]: v })} /></Field>
              : <Field key={k} label={fieldName(k)}><Num wide value={f[k] ?? 1} min={1} max={k === "percent" ? 100 : k === "seconds" ? 3600 : 1000} onChange={v => setF(id, { [k]: v })} /></Field>)}
            <div className="grid min-w-0 gap-4">
              <Field label={t("filters.exemptRoles")}><MultiPick options={rolePick(data.meta)} value={f.exemptRoles ?? []} max={20} empty={tc("noRoles")} onChange={exemptRoles => setF(id, { exemptRoles })} /></Field>
              <Field label={t("filters.exemptChannels")}><MultiPick channels options={chanPick(data.meta.all)} value={f.exemptChannels ?? []} max={20} empty={tc("noChannels")} onChange={exemptChannels => setF(id, { exemptChannels })} /></Field>
            </div>
          </div>
        </details>
      })}
    </Form>
  </Page>
}

/* ---------------- Channels ---------------- */
export function SetupChannels({ guildId }: { guildId: string }) {
  const { data, error, reload, save, act } = useSetup(guildId)
  const t = useMessages(extSetupMessages)
  if (!data) return <Loading error={error} retry={reload} />
  return <Page title={t("channels.title")} hint={t("channels.hint")}>
    <Sticky data={data} act={act} />
    <ImageOnly data={data} save={save} />
    <Honeypots data={data} save={save} />
    <PinsBadge data={data} save={save} />
    <Paginations data={data} act={act} />
    <Extras data={data} act={act} />
  </Page>
}

function Sticky({ data, act }: { data: Data; act: ActFn }) {
  const [channelId, setChannel] = useState<string | null>(null)
  const [text, setText] = useState("")
  const [error, setError] = useState<string | null>(null)
  const t = useMessages(extSetupMessages)
  const tc = useMessages(extMessages)
  const errorText = useErrorText()
  return <Card title={t("sticky.card", { n: data.sticky.length })} hint={t("sticky.hint")}>
    {data.sticky.map(s => <div key={s.channelId} className="flex items-start justify-between gap-3 rounded-xl border border-white/[.06] p-3">
      <div className="min-w-0"><p className="text-sm font-medium"># {nameOf(data.meta.all, s.channelId)}</p><p className="whitespace-pre-wrap break-words text-sm text-white/60">{s.text}</p></div>
      <ActionButton danger icon="delete" run={() => act("stickyRemove", { channelId: s.channelId })}>{tc("remove")}</ActionButton>
    </div>)}
    <div className="space-y-3">
      <ChannelSelect channels={data.meta.channels} value={channelId} onChange={setChannel} />
      <Text area value={text} max={2000} onChange={setText} placeholder={tc("message")} />
      <button type="button" className={btnPrimary} disabled={!channelId || !text.trim()} onClick={async () => {
        const err = await act("stickySave", { channelId, text })
        setError(err); if (!err) { setText(""); setChannel(null) }
      }}>{t("sticky.save")}</button>
      {error && <p className="text-sm text-rose-300">{errorText(error)}</p>}
    </div>
  </Card>
}

function ImageOnly({ data, save }: { data: Data; save: SaveFn }) {
  const t = useMessages(extSetupMessages)
  const tc = useMessages(extMessages)
  const s = useDraft(data.settings.imageOnly, v => save({ imageOnly: v }))
  return <Form title={t("image.title")} hint={t("image.hint")} state={s}>
    {s.draft.map((c, i) => <div key={i} className="flex flex-wrap items-center gap-3">
      <div className="min-w-48 flex-1"><ChannelSelect channels={data.meta.channels} value={c.channelId || null} onChange={channelId => s.set(x => patchAt(x, i, { channelId: channelId ?? "" }))} /></div>
      <label className="flex items-center gap-2 text-sm"><Switch label={t("image.captions")} checked={c.captions} onChange={captions => s.set(x => patchAt(x, i, { captions }))} />{t("image.captions")}</label>
      <button type="button" className={btn} aria-label={tc("remove")} onClick={() => s.set(x => remove(x, i))}><Trash2 size={14} /></button>
    </div>)}
    {s.draft.length < 20 && <button type="button" className={btn} onClick={() => s.set(x => [...x, { channelId: data.meta.channels[0]?.id ?? "", captions: true }])}><Plus size={14} />{t("addChannel")}</button>}
  </Form>
}

function Honeypots({ data, save }: { data: Data; save: SaveFn }) {
  const t = useMessages(extSetupMessages)
  const tc = useMessages(extMessages)
  const s = useDraft(data.settings.honeypots, v => save({ honeypots: v }))
  return <Form title={t("honey.title")} hint={t("honey.hint")} state={s}>
    {s.draft.map((h, i) => <div key={i} className="flex flex-wrap items-center gap-3">
      <div className="min-w-48 flex-1"><ChannelSelect channels={data.meta.channels} value={h.channelId || null} onChange={channelId => s.set(x => patchAt(x, i, { channelId: channelId ?? "" }))} /></div>
      <div className="w-40"><Select value={h.action} onChange={action => s.set(x => patchAt(x, i, { action }))} options={[{ id: "ban", label: t("honey.ban") }, { id: "kick", label: t("honey.kick") }, { id: "timeout", label: t("honey.timeout") }, { id: "delete", label: t("honey.delete") }]} /></div>
      <button type="button" className={btn} aria-label={tc("remove")} onClick={() => s.set(x => remove(x, i))}><Trash2 size={14} /></button>
    </div>)}
    {s.draft.length < 10 && <button type="button" className={btn} onClick={() => s.set(x => [...x, { channelId: data.meta.channels[0]?.id ?? "", action: "ban" as const }])}><Plus size={14} />{t("honey.add")}</button>}
  </Form>
}

function PinsBadge({ data, save }: { data: Data; save: SaveFn }) {
  const t = useMessages(extSetupMessages)
  const tc = useMessages(extMessages)
  const s = useDraft({ pins: data.settings.pins, badge: data.settings.badge }, v => save(v))
  return <Form title={t("pins.title")} state={s}>
    <Row title={t("pins.auto")} hint={t("pins.autoHint")}><Switch label={t("pins.auto")} checked={s.draft.pins.auto} onChange={auto => s.set(x => ({ ...x, pins: { ...x.pins, auto } }))} /></Row>
    <Field label={t("pins.channel")}><ChannelSelect channels={data.meta.channels} optional={tc("off")} value={s.draft.pins.archiveChannel} onChange={archiveChannel => s.set(x => ({ ...x, pins: { ...x.pins, archiveChannel } }))} /></Field>
    <div className="grid min-w-0 gap-5">
      <Field label={t("badge.role")}><RoleSelect assignable optional={tc("off")} roles={data.meta.roles} value={s.draft.badge.roleId} onChange={roleId => s.set(x => ({ ...x, badge: { ...x.badge, roleId } }))} /></Field>
      <Field label={t("badge.channel")}><ChannelSelect channels={data.meta.channels} optional={tc("off")} value={s.draft.badge.channelId} onChange={channelId => s.set(x => ({ ...x, badge: { ...x.badge, channelId } }))} /></Field>
    </div>
    <Field label={t("badge.message")}><Text area max={1000} value={s.draft.badge.message} onChange={message => s.set(x => ({ ...x, badge: { ...x.badge, message } }))} /></Field>
  </Form>
}

function Paginations({ data, act }: { data: Data; act: ActFn }) {
  const [name, setName] = useState("")
  const [pages, setPages] = useState("")
  const [error, setError] = useState<string | null>(null)
  const t = useMessages(extSetupMessages)
  const tc = useMessages(extMessages)
  const errorText = useErrorText()
  return <Card title={t("pages.card", { n: data.pagination.length })} hint={t("pages.hint")}>
    {data.pagination.map(p => <div key={p.name} className="flex items-center justify-between gap-3 rounded-xl border border-white/[.06] p-3">
      <div className="min-w-0"><p className="font-mono text-sm">{p.name}</p><p className="text-xs text-white/45">{t("pages.count", { n: p.pages.length })}</p></div>
      <div className="flex gap-2">
        <button type="button" className={btn} onClick={() => { setName(p.name); setPages(p.pages.join("\n---\n")) }}>{tc("edit")}</button>
        <ActionButton danger icon="delete" run={() => act("paginationRemove", { name: p.name })}>{tc("remove")}</ActionButton>
      </div>
    </div>)}
    <div className="space-y-3">
      <Text value={name} max={32} onChange={v => setName(v.toLowerCase())} placeholder={tc("namePlaceholder")} mono />
      <Text area value={pages} max={20000} onChange={setPages} placeholder={t("pages.placeholder")} />
      <button type="button" className={btnPrimary} disabled={!name.trim() || !pages.trim()} onClick={async () => {
        const err = await act("paginationSave", { name, pages: pages.split(/\n---\n/).map(p => p.trim()).filter(Boolean) })
        setError(err); if (!err) { setName(""); setPages("") }
      }}>{t("pages.save")}</button>
      {error && <p className="text-sm text-rose-300">{errorText(error)}</p>}
    </div>
  </Card>
}

export function ResponseExtras({ guildId }: { guildId: string }) {
  const { data, error, reload, act } = useSetup(guildId)
  return data ? <Extras data={data} act={act} /> : <Loading error={error} retry={reload} />
}

function Extras({ data, act }: { data: Data; act: ActFn }) {
  const [trigger, setTrigger] = useState("")
  const [add, setAdd] = useState<string[]>([])
  const [rem, setRem] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)
  const t = useMessages(extSetupMessages)
  const tc = useMessages(extMessages)
  const errorText = useErrorText()
  const roles = (meta: Meta) => rolePick(meta, true)
  return <Card title={t("extras.card")} hint={t("extras.hint")}>
    {data.autoresponderExtras.map(e => <div key={e.trigger} className="flex items-center justify-between gap-3 rounded-xl border border-white/[.06] p-3">
      <div className="min-w-0"><p className="truncate font-mono text-sm">{e.trigger}</p><p className="text-xs text-white/45">{t("extras.roles", { add: e.addRoles.length, remove: e.removeRoles.length })}</p></div>
      <div className="flex gap-2">
        <button type="button" className={btn} onClick={() => { setTrigger(e.trigger); setAdd(e.addRoles); setRem(e.removeRoles) }}>{tc("edit")}</button>
        <ActionButton danger icon="delete" run={() => act("autoresponderRemove", { trigger: e.trigger })}>{tc("remove")}</ActionButton>
      </div>
    </div>)}
    <Text value={trigger} max={100} onChange={setTrigger} placeholder={t("extras.trigger")} />
    <div className="grid min-w-0 gap-4">
      <Field label={t("extras.give")}><MultiPick options={roles(data.meta)} value={add} max={10} empty={tc("noRoles")} onChange={setAdd} /></Field>
      <Field label={t("extras.remove")}><MultiPick options={roles(data.meta)} value={rem} max={10} empty={tc("noRoles")} onChange={setRem} /></Field>
    </div>
    <button type="button" className={btnPrimary} disabled={!trigger.trim()} onClick={async () => {
      const err = await act("autoresponderSave", { trigger, addRoles: add, removeRoles: rem })
      setError(err); if (!err) { setTrigger(""); setAdd([]); setRem([]) }
    }}>{t("extras.save")}</button>
    {error && <p className="text-sm text-rose-300">{errorText(error)}</p>}
  </Card>
}

/* ---------------- Backups ---------------- */
export function SetupBackups({ guildId }: { guildId: string }) {
  const { data, error, reload, act } = useSetup(guildId)
  const [name, setName] = useState("")
  const [msg, setMsg] = useState<string | null>(null)
  const t = useMessages(extSetupMessages)
  const tc = useMessages(extMessages)
  const locale = useLocale()
  const errorText = useErrorText()
  if (!data) return <Loading error={error} retry={reload} />
  return <Page title={t("backups.title")} hint={t("backups.hint")}>
    <Card title={t("backups.card", { n: data.backups.length, max: data.maxBackups })}>
      <Notice tone="warn">{t("backups.warning")}</Notice>
      {data.backups.length === 0 && <p className="text-sm text-white/50">{t("backups.empty")}</p>}
      {data.backups.map(b => <div key={b.name} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[.06] p-3">
        <div><p className="font-mono text-sm">{b.name}</p><p className="text-xs text-white/45">{ago(b.createdAt, locale)}{b.by ? t("backups.by", { user: b.by }) : ""}</p></div>
        <div className="flex gap-2">
          <ActionButton confirm={t("backups.restoreConfirm", { name: b.name })} run={() => act("backupRestore", { name: b.name })}>{t("backups.restore")}</ActionButton>
          <ActionButton danger icon="delete" confirm={t("backups.deleteConfirm", { name: b.name })} run={() => act("backupDelete", { name: b.name })}>{tc("delete")}</ActionButton>
        </div>
      </div>)}
      <div className="flex flex-wrap items-center gap-3">
        <div className="w-56"><Text value={name} max={32} onChange={v => setName(v.toLowerCase())} placeholder={t("backups.name")} mono /></div>
        <button type="button" className={btnPrimary} onClick={async () => { const err = await act("backupCreate", name ? { name } : {}); setMsg(err); if (!err) setName("") }}>{t("backups.create")}</button>
      </div>
      {msg && <p className="text-sm text-rose-300">{errorText(msg)}</p>}
    </Card>
  </Page>
}
