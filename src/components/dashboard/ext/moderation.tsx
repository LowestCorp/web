"use client"

import { Plus, Trash2 } from "lucide-react"
import {
  ActionButton, Card, ChannelSelect, Field, Form, Loading, Notice, Page, RoleSelect, Text, ago, btn, input, useDraft, useSection,
  type Base,
} from "./ui"
import { useLocale, useMessages } from "@/components/site/locale"
import { extMessages } from "@/lib/i18n/areas/ext"

type Invoke = Record<string, { dm?: string; channel?: string }>
type Settings = {
  jailRoleId: string | null; jailChannelId: string | null; imuteRoleId: string | null; rmuteRoleId: string | null
  invoke: Invoke; restrictions: { command: string; roleId: string }[]
}
type Data = Base & {
  settings: Settings; invokeActions: string[]; invokeVariables: string[]
  hardbans: { userId: string; userTag: string | null; reason: string; createdAt: string }[]
}

export function Moderation({ guildId }: { guildId: string }) {
  const { data, error, reload, save, act } = useSection<Data>(guildId, "moderation")
  const t = useMessages(extMessages)
  const locale = useLocale()
  if (!data) return <Loading error={error} retry={reload} />
  return <Page title={t("mod.title")} hint={t("mod.hint")}>
    <Roles data={data} save={save} />
    <InvokeEditor data={data} save={save} />
    <Restrictions data={data} save={save} />
    <Card title={t("mod.hardbans")} hint={t("mod.hardbansHint")}>
      {data.hardbans.length === 0 ? <p className="text-sm text-white/50">{t("mod.noHardbans")}</p> : <div className="divide-y divide-white/[.06]">
        {data.hardbans.map(h => <div key={h.userId} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
          <div className="min-w-0"><p className="truncate text-sm font-medium">{h.userTag ?? h.userId}</p><p className="truncate text-xs text-white/45">{h.reason} · {ago(h.createdAt, locale)}</p></div>
          <ActionButton danger icon="delete" confirm={t("mod.unban")} run={() => act("unhardban", { userId: h.userId })}>{t("remove")}</ActionButton>
        </div>)}
      </div>}
    </Card>
  </Page>
}

type SaveFn = (c: unknown) => Promise<string | null>

function Roles({ data, save }: { data: Data; save: SaveFn }) {
  const t = useMessages(extMessages)
  const { invoke, restrictions, ...base } = data.settings
  void invoke; void restrictions
  const s = useDraft(base, v => save(v))
  const set = (p: Partial<typeof base>) => s.set(x => ({ ...x, ...p }))
  const { roles, channels } = data.meta
  return <Form title={t("jail.title")} hint={t("jail.hint")} state={s}>
    <div className="grid min-w-0 gap-5">
      <Field label={t("jail.role")}><RoleSelect assignable optional={t("notSet")} roles={roles} value={s.draft.jailRoleId} onChange={jailRoleId => set({ jailRoleId })} /></Field>
      <Field label={t("jail.channel")}><ChannelSelect optional={t("notSet")} channels={channels} value={s.draft.jailChannelId} onChange={jailChannelId => set({ jailChannelId })} /></Field>
      <Field label={t("jail.imute")}><RoleSelect assignable optional={t("notSet")} roles={roles} value={s.draft.imuteRoleId} onChange={imuteRoleId => set({ imuteRoleId })} /></Field>
      <Field label={t("jail.rmute")}><RoleSelect assignable optional={t("notSet")} roles={roles} value={s.draft.rmuteRoleId} onChange={rmuteRoleId => set({ rmuteRoleId })} /></Field>
    </div>
  </Form>
}

function InvokeEditor({ data, save }: { data: Data; save: SaveFn }) {
  const t = useMessages(extMessages)
  const s = useDraft(data.settings.invoke, v => save({ invoke: v }))
  const set = (action: string, key: "dm" | "channel", value: string) => s.set(x => ({ ...x, [action]: { ...x[action], [key]: value } }))
  return <Form title={t("invoke.title")} hint={t("invoke.hint")} state={s}>
    <p className="text-xs leading-5 text-white/50">{t("invoke.variables", { list: data.invokeVariables.join(" ") })}</p>
    <div className="space-y-4">
      {data.invokeActions.map(a => <div key={a} className="grid gap-3 rounded-2xl border border-line bg-white/[.025] p-4 sm:grid-cols-2">
        <p className="text-sm font-medium sm:col-span-2">{a}</p>
        <Field label={t("invoke.dm")}><Text area value={s.draft[a]?.dm ?? ""} max={1500} onChange={v => set(a, "dm", v)} /></Field>
        <Field label={t("channel")}><Text area value={s.draft[a]?.channel ?? ""} max={1500} onChange={v => set(a, "channel", v)} /></Field>
      </div>)}
    </div>
  </Form>
}

function Restrictions({ data, save }: { data: Data; save: SaveFn }) {
  const t = useMessages(extMessages)
  const s = useDraft(data.settings.restrictions, v => save({ restrictions: v }))
  const roles = data.meta.roles
  return <Form title={t("restrict.title")} hint={t("restrict.hint")} state={s}>
    {s.draft.length === 0 && <p className="text-sm text-white/50">{t("restrict.empty")}</p>}
    {s.draft.map((r, i) => <div key={i} className="flex flex-wrap items-center gap-3">
      <input className={`${input} w-40 font-mono`} value={r.command} maxLength={40} placeholder={t("restrict.command")} onChange={e => s.set(x => x.map((y, j) => (j === i ? { ...y, command: e.target.value.toLowerCase() } : y)))} />
      <div className="min-w-48 flex-1"><RoleSelect roles={roles} value={r.roleId} onChange={roleId => s.set(x => x.map((y, j) => (j === i ? { ...y, roleId: roleId ?? "" } : y)))} /></div>
      <button type="button" className={btn} aria-label={t("remove")} onClick={() => s.set(x => x.filter((_, j) => j !== i))}><Trash2 size={14} /></button>
    </div>)}
    {s.draft.length < 50 && <button type="button" className={btn} onClick={() => s.set(x => [...x, { command: "", roleId: roles[0]?.id ?? "" }])}><Plus size={14} />{t("restrict.add")}</button>}
    {s.draft.some(r => r.roleId && !roles.some(x => x.id === r.roleId)) && <Notice tone="warn">{t("restrict.stale")}</Notice>}
  </Form>
}
