"use client"

import { useState } from "react"
import { Plus, Trash2 } from "lucide-react"
import {
  ActionButton, Card, ChannelSelect, Field, Form, IdList, LineList, Loading, MultiPick, Page, RoleSelect, Row, Select, Switch, Text,
  btn, btnPrimary, chanPick, input, nameOf, rolePick, useDraft, useSection, useErrorText, type Base,
} from "./ui"
import { useMessages } from "@/components/site/locale"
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
  canManageBackups: boolean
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

/* ---------------- Channels ---------------- */
export function SetupChannels({ guildId }: { guildId: string }) {
  const { data, error, reload, save, act } = useSetup(guildId)
  const t = useMessages(extSetupMessages)
  if (!data) return <Loading error={error} retry={reload} />
  return <Page title={t("channels.title")} hint={t("channels.hint")}>
    <Sticky data={data} act={act} />
    <ImageOnly data={data} save={save} />
    <PinsBadge data={data} save={save} />
    <Paginations data={data} act={act} />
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

