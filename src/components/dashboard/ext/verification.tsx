"use client"

import { ActionButton, Card, ChannelSelect, Field, Form, Loading, MultiPick, Notice, Num, Page, Pill, RoleSelect, Row, Select, Switch, Text, rolePick, useDraft, useSection, type Base } from "./ui"
import { changes } from "./community-shared"
import { useState } from "react"
import { useLocale, useMessages } from "@/components/site/locale"
import { format } from "@/lib/i18n"
import { verificationMessages, type VerificationKey } from "@/lib/i18n/areas/ext-verification"

type Question = { q: string; answers: string[] }
type Settings = {
  enabled: boolean; method: string; roleId: string | null; gateRoleId: string | null; extraRoleIds: string[]; removeRoleIds: string[]
  channelId: string | null; logChannelId: string | null; questions: Question[]; linked: string[]
  minAccountDays: number; minAccountAction: string; kickAfter: number; remindAfter: number
  skipRoleIds: string[]; skipInvites: string[]; skipAccountDays: number; remember: boolean; holdWelcome: boolean; holdAutorole: boolean
  hideChannels: boolean; reviewAccountDays: number; reviewNoAvatar: boolean; checkAlts: boolean; retentionDays: number; raidMode: string
}
type Numbers = Record<"joined" | "verified" | "skipped" | "review" | "denied" | "kicked" | "failed", number>
type Waiting = { userId: string; name: string | null; state: string; joinedAt: string | null; reasons: string[] }
type Data = Base & {
  settings: Settings; methods: Record<string, string>; accounts: Record<string, string>; problems: string[]; job: string | null
  stats: Record<"7" | "30" | "90", Numbers>; waiting: Waiting[]
}

const METRICS = ["joined", "verified", "skipped", "review", "denied", "kicked", "failed"] as const

export function Verification({ guildId }: { guildId: string }) {
  const { data, error, reload, save, act } = useSection<Data>(guildId, "verification")
  const t = useMessages(verificationMessages)
  const locale = useLocale()
  const [existing, setExisting] = useState("leave")
  if (!data) return <Loading error={error} retry={reload} />

  const decide = (userId: string, action: string) => async () => {
    let reason = ""
    if (action === "deny" || action === "ask") {
      const typed = window.prompt(t(action === "deny" ? "denyPrompt" : "askPrompt"))
      if (typed === null || (action === "ask" && !typed.trim())) return null
      reason = typed.slice(0, 500)
    }
    return act("decide", { userId, action, reason })
  }

  return <Page title={t("title")} hint={t("hint")}>
    {data.problems.length > 0 && <Notice tone="warn">{data.problems.join(" ")}</Notice>}
    {data.job && <Notice>{t("job")}</Notice>}
    <Card title={t("setup")} hint={t("setupHint")}>
      <Field label={t("existing")}>
        <Select value={existing} onChange={setExisting} options={["leave", "role", "verify"].map(id => ({ id, label: t(`existing.${id}` as VerificationKey) }))} />
      </Field>
      <div className="flex flex-wrap gap-3">
        <ActionButton confirm={t("runConfirm")} run={() => act("setup", { existing })}>{t("run")}</ActionButton>
        {data.settings.enabled && <ActionButton run={() => act("post")}>{t("post")}</ActionButton>}
      </div>
    </Card>

    <SettingsForm data={data} save={save} />

    <Card title={t("waiting")}>
      {data.waiting.length === 0 && <p className="text-sm text-white/50">{t("nobody")}</p>}
      {data.waiting.map(member => <div key={member.userId} className="space-y-2 border-b border-white/[.06] pb-4 last:border-0 last:pb-0">
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span className="font-medium">{member.name ?? member.userId}</span>
          <Pill on={member.state === "review"}>{t(`state.${member.state}` as VerificationKey)}</Pill>
          {member.joinedAt && <span className="text-xs text-white/45">{new Date(member.joinedAt).toLocaleString(locale === "es" ? "es" : "en-US")}</span>}
        </div>
        {member.reasons.length > 0 && <p className="text-xs text-white/50">{member.reasons.join(" · ")}</p>}
        <div className="flex flex-wrap gap-2">
          {(["approve", "ask", "deny", "kick", "ban"] as const).map(action =>
            <ActionButton key={action} danger={action === "kick" || action === "ban"} confirm={action === "kick" || action === "ban" ? `${t(action)}?` : undefined} run={decide(member.userId, action)}>{t(action)}</ActionButton>)}
        </div>
      </div>)}
    </Card>

    <Card title={t("numbers")}>
      <div className="grid gap-4 sm:grid-cols-3">
        {(["7", "30", "90"] as const).map(days => <div key={days} className="rounded-xl bg-white/[.04] p-4">
          <p className="text-sm font-medium">{format(t("days"), { n: days })}</p>
          <dl className="mt-2 space-y-1 text-sm text-white/60">
            {METRICS.map(metric => <div key={metric} className="flex justify-between gap-3"><dt>{t(metric)}</dt><dd className="text-white">{data.stats[days][metric]}</dd></div>)}
          </dl>
        </div>)}
      </div>
    </Card>
  </Page>
}

function SettingsForm({ data, save }: { data: Data; save: (c: unknown) => Promise<string | null> }) {
  const t = useMessages(verificationMessages)
  const s = useDraft(data.settings, v => save(changes(data.settings, { ...v, questions: v.questions.filter(q => q.q.trim()) })))
  const d = s.draft
  const set = (p: Partial<Settings>) => s.set(x => ({ ...x, ...p }))
  const { roles, channels } = data.meta

  const toggle = (key: "enabled" | "hideChannels" | "holdWelcome" | "holdAutorole" | "remember" | "reviewNoAvatar" | "checkAlts", label: VerificationKey, hint?: VerificationKey) =>
    <Row title={t(label)} hint={hint && t(hint)}><Switch label={t(label)} checked={d[key]} onChange={value => set({ [key]: value })} /></Row>
  const number = (key: "kickAfter" | "remindAfter" | "minAccountDays" | "skipAccountDays" | "reviewAccountDays" | "retentionDays", label: VerificationKey, min: number, max: number, hint?: VerificationKey) =>
    <Field label={t(label)} hint={hint && t(hint)}><Num wide value={d[key]} min={min} max={max} onChange={value => set({ [key]: value })} /></Field>
  const rolesField = (key: "extraRoleIds" | "removeRoleIds" | "skipRoleIds", label: VerificationKey) =>
    <Field label={t(label)}><MultiPick options={rolePick(data.meta, key !== "skipRoleIds")} value={d[key]} max={10} empty="" onChange={value => set({ [key]: value })} /></Field>
  const question = (i: number, patch: Partial<Question>) => set({
    questions: Array.from({ length: 5 }, (_, n) => ({ q: d.questions[n]?.q ?? "", answers: d.questions[n]?.answers ?? [], ...(n === i ? patch : {}) }))
      .filter((q, n) => n <= i || q.q || q.answers.length),
  })

  return <Form title={t("settings")} state={s}>
    {toggle("enabled", "enabled")}
    <Field label={t("method")}><Select value={d.method} onChange={method => set({ method })} options={Object.keys(data.methods).map(id => ({ id, label: t(`method.${id}` as VerificationKey) }))} /></Field>
    {d.method === "linked" && <Field label={t("accounts")}>
      <span className="flex flex-wrap justify-end gap-3">
        {Object.entries(data.accounts).map(([id, name]) => <label key={id} className="inline-flex items-center gap-1.5">
          <input type="checkbox" checked={d.linked.includes(id)} onChange={e => set({ linked: e.target.checked ? [...d.linked, id] : d.linked.filter(x => x !== id) })} />{name}
        </label>)}
      </span>
    </Field>}
    <Field label={t("roleId")}><RoleSelect assignable value={d.roleId} roles={roles} onChange={roleId => set({ roleId })} /></Field>
    <Field label={t("gateRoleId")}><RoleSelect assignable value={d.gateRoleId} roles={roles} onChange={gateRoleId => set({ gateRoleId })} /></Field>
    {rolesField("extraRoleIds", "extra")}
    {rolesField("removeRoleIds", "remove")}
    <Field label={t("channelId")}><ChannelSelect value={d.channelId} channels={channels} onChange={channelId => set({ channelId })} /></Field>
    <Field label={t("logChannelId")}><ChannelSelect value={d.logChannelId} channels={channels} onChange={logChannelId => set({ logChannelId })} /></Field>
    {d.method === "questions" && <div className="space-y-3">
      <p className="text-sm font-medium">{t("questions")}</p>
      {Array.from({ length: 5 }, (_, i) => <div key={i} className="grid gap-2 sm:grid-cols-2">
        <Text value={d.questions[i]?.q ?? ""} max={100} placeholder={format(t("question"), { n: i + 1 })} onChange={q => question(i, { q })} />
        <Text value={(d.questions[i]?.answers ?? []).join(",")} max={400} placeholder={t("answers")} onChange={raw => question(i, { answers: raw ? raw.split(",") : [] })} />
      </div>)}
    </div>}
    {number("kickAfter", "kickAfter", 0, 43200, "zeroOff")}
    {number("remindAfter", "remindAfter", 0, 43200, "zeroOff")}
    {number("minAccountDays", "minAccountDays", 0, 3650, "zeroOff")}
    <Field label={t("minAccountAction")}><Select value={d.minAccountAction} onChange={minAccountAction => set({ minAccountAction })} options={["kick", "review"].map(id => ({ id, label: t(`action.${id}` as VerificationKey) }))} /></Field>
    {rolesField("skipRoleIds", "skipRoles")}
    <Field label={t("skipInvites")}><Text value={d.skipInvites.join(",")} max={300} onChange={raw => set({ skipInvites: raw ? raw.split(",") : [] })} /></Field>
    {number("skipAccountDays", "skipDays", 0, 3650, "zeroOff")}
    {number("reviewAccountDays", "reviewDays", 0, 3650, "zeroOff")}
    {toggle("reviewNoAvatar", "noAvatar")}
    {toggle("checkAlts", "alts", "altsHint")}
    {d.checkAlts && number("retentionDays", "retention", 1, 90)}
    <Field label={t("raid")}><Select value={d.raidMode} onChange={raidMode => set({ raidMode })} options={["off", "captcha", "review"].map(id => ({ id, label: t(`raid.${id}` as VerificationKey) }))} /></Field>
    {toggle("hideChannels", "hide")}
    {toggle("holdWelcome", "holdWelcome")}
    {toggle("holdAutorole", "holdAutorole")}
    {toggle("remember", "remember")}
  </Form>
}
