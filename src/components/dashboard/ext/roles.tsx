"use client"

import { useState } from "react"
import {
  ActionButton, Card, ChannelSelect, Field, Form, IdList, LineList, Loading, MultiPick, Notice, Num, Page, RoleSelect, Row, Select,
  Switch, Text, nameOf, rolePick, useDraft, useSection, type Base,
} from "./ui"
import { useMessages } from "@/components/site/locale"
import { rolesMessages, type RolesKey } from "@/lib/i18n/areas/roles"
import { extMessages } from "@/lib/i18n/areas/ext"

type Kind = "reaction" | "button" | "drop"
type Set_ = { messageId: string; channelId: string | null; requiredRoles: string[]; requireAll: boolean }
type Reaction = Set_ & { mode: "normal" | "unique" | "verify" | "drop"; items: { emoji: string; label: string; roleId: string }[] }
type ButtonSet = Set_ & { buttons: { roleId: string; style: number; emoji: string; label: string }[] }
type Dropdown = Set_ & {
  placeholder: string; min: number; max: number | null; exclusive: boolean; message: string
  options: { roleId: string; title: string; emoji: string; description: string }[]
}
type Booster = { enabled: boolean; baseRoleId: string | null; awardRoleId: string | null; limit: number; shareMax: number; shareLimit: number; blockedWords: string[] }
type Data = Base & {
  can: { manage: boolean; owner: boolean }
  limits: { sticky: number; reaction: number; button: number; drop: number; perMessage: number; booster: { roles: number; words: number; word: number; shareMax: number; shareLimit: number } }
  allRoles: { id: string; name: string; color: string }[]
  sticky: { roleId: string; userId: string | null; userName: string | null }[]
  restore: boolean
  reaction: Reaction[]
  buttons: ButtonSet[]
  dropdowns: Dropdown[]
  booster: { settings: Booster; roles: { userId: string; userName: string | null; roleId: string; linked: boolean; shared: number }[] }
}
type Act = (action: string, body?: unknown) => Promise<string | null>
type Save = (body: unknown) => Promise<string | null>
type Api = { data: Data; act: Act; save: Save; guildId: string }

export type RolesView = "reactions" | "button-roles" | "dropdown-roles" | "sticky-roles" | "boosters"

const PAGES: Record<RolesView, { title: RolesKey; hint: RolesKey; View: (props: Api) => React.ReactNode }> = {
  reactions: { title: "rr.title", hint: "rr.hint", View: Reactions },
  "button-roles": { title: "btn.title", hint: "btn.hint", View: Buttons },
  "dropdown-roles": { title: "dd.title", hint: "dd.hint", View: Dropdowns },
  "sticky-roles": { title: "sticky.title", hint: "sticky.hint", View: Sticky },
  boosters: { title: "boost.title", hint: "boost.hint", View: Boosters },
}

export function Roles({ guildId, view }: { guildId: string; view: RolesView }) {
  const { data, error, reload, save, act } = useSection<Data>(guildId, "roles")
  const t = useMessages(rolesMessages)
  if (!data) return <Loading error={error} retry={reload} />
  const { title, hint, View } = PAGES[view]
  return <Page title={t(title)} hint={t(hint)}>
    {!data.can.manage && view !== "boosters" && <Notice tone="warn">{t("perm.manage")}</Notice>}
    <View data={data} act={act} save={save} guildId={guildId} />
  </Page>
}

/* ---------------- shared ---------------- */
function MessageCard({ guildId, data, entry, kind, act, children }: { guildId: string; data: Data; entry: Set_; kind: Kind; act: Act; children: React.ReactNode }) {
  const t = useMessages(rolesMessages)
  const channel = data.meta.all.find(c => c.id === entry.channelId)
  return <Card title={`#${channel?.name ?? t("deleted")}`}>
    <a className="break-all font-mono text-xs text-white/50 hover:underline" target="_blank" rel="noreferrer"
      href={`https://discord.com/channels/${guildId}/${entry.channelId}/${entry.messageId}`}>{t("open")} · {entry.messageId}</a>
    {children}
    <Required data={data} entry={entry} kind={kind} act={act} />
    <ActionButton danger icon="delete" confirm={t("removeAllConfirm")} run={() => act("messageRemove", { kind, messageId: entry.messageId })}>{t("removeAll")}</ActionButton>
  </Card>
}

function Required({ data, entry, kind, act }: { data: Data; entry: Set_; kind: Kind; act: Act }) {
  const t = useMessages(rolesMessages)
  const x = useMessages(extMessages)
  const s = useDraft({ roleIds: entry.requiredRoles, requireAll: entry.requireAll }, v => act("required", { kind, messageId: entry.messageId, ...v }))
  return <details className="rounded-xl border border-white/[.06] p-4" open={entry.requiredRoles.length > 0}>
    <summary className="cursor-pointer text-sm font-medium">{t("required.title")}</summary>
    <div className="mt-4"><Form state={s}>
      <Field label={t("required.title")} hint={t("required.hint")}>
        <MultiPick options={data.allRoles} value={s.draft.roleIds} max={10} empty={x("noRolesBare")} onChange={roleIds => s.set(d => ({ ...d, roleIds }))} />
      </Field>
      <Field label={t("required.title")}>
        <Select value={s.draft.requireAll ? "all" : "any"} onChange={v => s.set(d => ({ ...d, requireAll: v === "all" }))}
          options={[{ id: "any", label: t("required.any") }, { id: "all", label: t("required.all") }]} />
      </Field>
    </Form></div>
  </details>
}

function Reset({ kind, act, show }: { kind: Kind; act: Act; show: boolean }) {
  const t = useMessages(rolesMessages)
  return show ? <ActionButton danger icon="delete" confirm={t("resetConfirm")} run={() => act("reset", { kind })}>{t("reset")}</ActionButton> : null
}

function RolePick({ data, value, onChange }: { data: Data; value: string | null; onChange: (v: string | null) => void }) {
  const t = useMessages(rolesMessages)
  return <Field label={t("role")}><RoleSelect assignable roles={data.meta.roles} value={value} onChange={onChange} /></Field>
}

/* ---------------- reaction roles ---------------- */
function ReactionForm({ data, act, messageId }: { data: Data; act: Act; messageId?: string }) {
  const t = useMessages(rolesMessages)
  const [link, setLink] = useState("")
  const [emoji, setEmoji] = useState("")
  const [roleId, setRole] = useState<string | null>(null)
  return <div className="space-y-4">
    {!messageId && <Field label={t("link")} hint={t("linkHint")}><Text max={200} value={link} onChange={setLink} /></Field>}
    <Field label={t("rr.emoji")}><Text max={80} value={emoji} onChange={setEmoji} placeholder="✅" /></Field>
    <RolePick data={data} value={roleId} onChange={setRole} />
    <ActionButton icon="add" run={async () => {
      if ((!messageId && !link.trim()) || !emoji.trim() || !roleId) return t("need")
      const issue = await act("reactionAdd", { ...(messageId ? { messageId } : { link: link.trim() }), emoji: emoji.trim(), roleId })
      if (!issue) { setEmoji(""); setRole(null) }
      return issue
    }}>{t(messageId ? "rr.addHere" : "rr.addButton")}</ActionButton>
  </div>
}

function Reactions({ data, act, guildId }: Api) {
  const t = useMessages(rolesMessages)
  const restore = useDraft({ enabled: data.restore }, v => act("restore", v))
  return <>
    <Form state={restore}>
      <Row title={t("rr.restore")} hint={t("rr.restoreHint")}><Switch label={t("rr.restore")} checked={restore.draft.enabled} onChange={enabled => restore.set({ enabled })} /></Row>
    </Form>
    <Card title={t("rr.add")} hint={t("count", { n: data.reaction.length, max: data.limits.reaction })}><ReactionForm data={data} act={act} /></Card>
    {data.reaction.length === 0 && <p className="text-sm text-white/50">{t("rr.empty")}</p>}
    {data.reaction.map(r => <MessageCard key={r.messageId} guildId={guildId} data={data} entry={r} kind="reaction" act={act}>
      {r.items.map(i => <Row key={i.emoji} title={`${i.label}  @${nameOf(data.allRoles, i.roleId)}`}>
        <ActionButton danger icon="delete" confirm={t("rr.confirm")} run={() => act("reactionRemove", { messageId: r.messageId, emoji: i.emoji })}>{""}</ActionButton>
      </Row>)}
      <Field label={t("rr.mode")}>
        <Select value={r.mode} onChange={mode => void act("reactionMode", { messageId: r.messageId, mode })}
          options={(["normal", "unique", "verify", "drop"] as const).map(id => ({ id, label: t(`rr.${id}`) }))} />
      </Field>
      <ReactionForm data={data} act={act} messageId={r.messageId} />
    </MessageCard>)}
    <Reset kind="reaction" act={act} show={data.reaction.length > 0} />
  </>
}

/* ---------------- button roles ---------------- */
const STYLES = ["blurple", "gray", "green", "red"] as const
const STYLE_COLOR: Record<number, string> = { 1: "#5865f2", 2: "#4e5058", 3: "#248046", 4: "#da373c" }

function ButtonForm({ data, act, messageId }: { data: Data; act: Act; messageId?: string }) {
  const t = useMessages(rolesMessages)
  const [link, setLink] = useState("")
  const [roleId, setRole] = useState<string | null>(null)
  const [style, setStyle] = useState<typeof STYLES[number]>("gray")
  const [emoji, setEmoji] = useState("")
  const [label, setLabel] = useState("")
  return <div className="space-y-4">
    {!messageId && <Field label={t("link")} hint={t("btn.linkHint")}><Text max={200} value={link} onChange={setLink} /></Field>}
    <RolePick data={data} value={roleId} onChange={setRole} />
    <Field label={t("btn.style")}><Select value={style} onChange={setStyle} options={STYLES.map(id => ({ id, label: t(`btn.${id}`) }))} /></Field>
    <Field label={t("btn.emoji")}><Text max={80} value={emoji} onChange={setEmoji} /></Field>
    <Field label={t("btn.label")} hint={t("btn.labelHint")}><Text max={80} value={label} onChange={setLabel} /></Field>
    <ActionButton icon="add" run={async () => {
      if ((!messageId && !link.trim()) || !roleId || (!emoji.trim() && !label.trim())) return t("need")
      const issue = await act("buttonAdd", { ...(messageId ? { messageId } : { link: link.trim() }), roleId, style, emoji: emoji.trim(), label: label.trim() })
      if (!issue) { setRole(null); setEmoji(""); setLabel("") }
      return issue
    }}>{t(messageId ? "btn.addHere" : "btn.addButton")}</ActionButton>
  </div>
}

function Buttons({ data, act, guildId }: Api) {
  const t = useMessages(rolesMessages)
  return <>
    <Card title={t("btn.add")} hint={t("count", { n: data.buttons.length, max: data.limits.button })}><ButtonForm data={data} act={act} /></Card>
    {data.buttons.length === 0 && <p className="text-sm text-white/50">{t("btn.empty")}</p>}
    {data.buttons.map(set => <MessageCard key={set.messageId} guildId={guildId} data={data} entry={set} kind="button" act={act}>
      {set.buttons.map((b, i) => <Row key={b.roleId} title={`@${nameOf(data.allRoles, b.roleId)}`}>
        <span className="flex items-center gap-3">
          <span className="rounded-md px-3 py-1.5 text-sm text-white" style={{ backgroundColor: STYLE_COLOR[b.style] ?? STYLE_COLOR[2] }}>{`${b.emoji} ${b.label}`.trim() || nameOf(data.allRoles, b.roleId)}</span>
          <ActionButton danger icon="delete" confirm={t("btn.confirm")} run={() => act("buttonRemove", { messageId: set.messageId, index: i + 1 })}>{""}</ActionButton>
        </span>
      </Row>)}
      {set.buttons.length < data.limits.perMessage && <ButtonForm data={data} act={act} messageId={set.messageId} />}
    </MessageCard>)}
    <Reset kind="button" act={act} show={data.buttons.length > 0} />
  </>
}

/* ---------------- dropdown roles ---------------- */
type Choice = { title: string; emoji: string; description: string }
function ChoiceFields({ value, onChange }: { value: Choice; onChange: (v: Choice) => void }) {
  const t = useMessages(rolesMessages)
  return <>
    <Field label={t("dd.optionTitle")} hint={t("dd.optionTitleHint")}><Text max={100} value={value.title} onChange={title => onChange({ ...value, title })} /></Field>
    <Field label={t("dd.emoji")}><Text max={80} value={value.emoji} onChange={emoji => onChange({ ...value, emoji })} /></Field>
    <Field label={t("dd.description")}><Text max={100} value={value.description} onChange={description => onChange({ ...value, description })} /></Field>
  </>
}
const EMPTY: Choice = { title: "", emoji: "", description: "" }

function CreateDropdown({ data, act }: { data: Data; act: Act }) {
  const t = useMessages(rolesMessages)
  const x = useMessages(extMessages)
  const [channelId, setChannel] = useState<string | null>(null)
  const [roleId, setRole] = useState<string | null>(null)
  const [choice, setChoice] = useState(EMPTY)
  return <Card title={t("dd.create")} hint={t("count", { n: data.dropdowns.length, max: data.limits.drop })}>
    <Field label={x("channel")}><ChannelSelect value={channelId} channels={data.meta.channels} onChange={setChannel} /></Field>
    <RolePick data={data} value={roleId} onChange={setRole} />
    <ChoiceFields value={choice} onChange={setChoice} />
    <ActionButton icon="add" run={async () => {
      if (!channelId || !roleId) return t("need")
      const issue = await act("dropdownCreate", { channelId, roleId, ...choice })
      if (!issue) { setRole(null); setChoice(EMPTY) }
      return issue
    }}>{t("dd.createButton")}</ActionButton>
  </Card>
}

function DropdownItem({ data, set, act }: { data: Data; set: Dropdown; act: Act }) {
  const t = useMessages(rolesMessages)
  const x = useMessages(extMessages)
  const [roleId, setRole] = useState<string | null>(null)
  const [choice, setChoice] = useState(EMPTY)
  const settings = useDraft({ placeholder: set.placeholder, min: set.min, max: set.max ?? set.options.length, exclusive: set.exclusive },
    v => act("dropdownEdit", { messageId: set.messageId, ...v }))
  const message = useDraft({ message: set.message }, v => act("dropdownMessage", { messageId: set.messageId, ...v }))
  const d = settings.draft
  return <>
    {set.options.map((o, i) => <Row key={o.roleId} title={`${o.emoji} ${o.title} · @${nameOf(data.allRoles, o.roleId)}`.trim()} hint={o.description}>
      <span className="flex gap-2">
        <ActionButton run={async () => { setRole(o.roleId); setChoice({ title: o.title, emoji: o.emoji, description: o.description }); return null }}>{x("edit")}</ActionButton>
        <ActionButton danger icon="delete" confirm={t("dd.confirm")} run={() => act("optionRemove", { messageId: set.messageId, index: i + 1 })}>{""}</ActionButton>
      </span>
    </Row>)}
    <div className="space-y-4">
      <p className="text-sm font-medium">{t("dd.option")}</p>
      <RolePick data={data} value={roleId} onChange={setRole} />
      <ChoiceFields value={choice} onChange={setChoice} />
      <ActionButton icon="add" run={async () => {
        if (!roleId) return t("need")
        const issue = await act("optionSave", { messageId: set.messageId, roleId, ...choice })
        if (!issue) { setRole(null); setChoice(EMPTY) }
        return issue
      }}>{t("dd.optionSave")}</ActionButton>
    </div>
    <Form title={t("dd.settings")} state={settings}>
      <Field label={t("dd.placeholder")}><Text max={150} value={d.placeholder} onChange={placeholder => settings.set(v => ({ ...v, placeholder }))} /></Field>
      <Field label={t("dd.min")}><Num min={0} max={set.options.length} value={d.min} onChange={min => settings.set(v => ({ ...v, min }))} /></Field>
      <Field label={t("dd.max")}><Num min={1} max={set.options.length} value={d.max} onChange={max => settings.set(v => ({ ...v, max }))} /></Field>
      <Row title={t("dd.exclusive")} hint={t("dd.exclusiveHint")}><Switch label={t("dd.exclusive")} checked={d.exclusive} onChange={exclusive => settings.set(v => ({ ...v, exclusive }))} /></Row>
    </Form>
    <Form state={message}>
      <Field label={t("dd.message")} hint={t("dd.messageHint")}><Text area mono max={4000} value={message.draft.message} onChange={v => message.set({ message: v })} /></Field>
    </Form>
  </>
}

function Dropdowns({ data, act, guildId }: Api) {
  const t = useMessages(rolesMessages)
  return <>
    <CreateDropdown data={data} act={act} />
    {data.dropdowns.length === 0 && <p className="text-sm text-white/50">{t("dd.empty")}</p>}
    {data.dropdowns.map(set => <MessageCard key={set.messageId} guildId={guildId} data={data} entry={set} kind="drop" act={act}>
      <DropdownItem data={data} set={set} act={act} />
    </MessageCard>)}
    <Reset kind="drop" act={act} show={data.dropdowns.length > 0} />
  </>
}

/* ---------------- sticky roles ---------------- */
function Sticky({ data, act }: Api) {
  const t = useMessages(rolesMessages)
  const x = useMessages(extMessages)
  const [roleIds, setRoles] = useState<string[]>([])
  const [users, setUsers] = useState<string[]>([])
  return <>
    {!data.can.owner && <Notice tone="warn">{t("perm.owner")}</Notice>}
    <Card title={t("sticky.add")} hint={t("count", { n: data.sticky.length, max: data.limits.sticky })}>
      <Field label={t("sticky.roles")}><MultiPick options={rolePick(data.meta, true)} value={roleIds} max={10} empty={x("noRoles")} onChange={setRoles} /></Field>
      <Field label={t("sticky.member")} hint={t("sticky.memberHint")}><IdList max={1} value={users} onChange={setUsers} /></Field>
      <ActionButton icon="add" run={async () => {
        if (!roleIds.length) return t("need")
        const issue = await act("stickyAdd", { roleIds, userId: users[0] ?? null })
        if (!issue) { setRoles([]); setUsers([]) }
        return issue
      }}>{t("sticky.addButton")}</ActionButton>
    </Card>
    <Card>
      {data.sticky.length === 0 && <p className="text-sm text-white/50">{t("sticky.empty")}</p>}
      {data.sticky.map(e => <Row key={`${e.roleId}:${e.userId}`} title={`@${nameOf(data.allRoles, e.roleId)}`} hint={e.userId ? `@${e.userName ?? e.userId}` : t("sticky.everyone")}>
        <ActionButton danger icon="delete" confirm={t("sticky.confirm")} run={() => act("stickyRemove", { roleId: e.roleId, userId: e.userId })}>{x("remove")}</ActionButton>
      </Row>)}
      {data.sticky.length > 0 && <ActionButton danger icon="delete" confirm={t("resetConfirm")} run={() => act("stickyReset")}>{t("reset")}</ActionButton>}
    </Card>
  </>
}

/* ---------------- booster roles ---------------- */
function Boosters({ data, act, save }: Api) {
  const t = useMessages(rolesMessages)
  const x = useMessages(extMessages)
  const source = data.booster.settings
  // Solo se envía lo que cambia: el rol premio pide más permisos que el resto.
  const s = useDraft(source, v => save({ booster: Object.fromEntries(Object.entries(v).filter(([k, value]) => JSON.stringify(value) !== JSON.stringify(source[k as keyof Booster]))) }))
  const set = (p: Partial<Booster>) => s.set(d => ({ ...d, ...p }))
  const limits = data.limits.booster
  const [users, setUsers] = useState<string[]>([])
  const [roleId, setRole] = useState<string | null>(null)
  return <>
    <Form title={t("boost.title")} state={s}>
      <Row title={x("enabled")}><Switch label={t("boost.title")} checked={s.draft.enabled} onChange={enabled => set({ enabled })} /></Row>
      <Field label={t("boost.base")}><RoleSelect optional={x("default")} roles={data.meta.roles} value={s.draft.baseRoleId} onChange={baseRoleId => set({ baseRoleId })} /></Field>
      <Field label={t("boost.award")}><RoleSelect assignable optional={x("none")} roles={data.meta.roles} value={s.draft.awardRoleId} onChange={awardRoleId => set({ awardRoleId })} /></Field>
      <Field label={t("boost.limit")} hint={t("boost.limitHint")}><Num wide value={s.draft.limit} min={0} max={limits.roles} onChange={limit => set({ limit })} /></Field>
      <Field label={t("boost.shareMax")}><Num wide value={s.draft.shareMax} min={0} max={limits.shareMax} onChange={shareMax => set({ shareMax })} /></Field>
      <Field label={t("boost.shareLimit")}><Num wide value={s.draft.shareLimit} min={0} max={limits.shareLimit} onChange={shareLimit => set({ shareLimit })} /></Field>
      <Field label={t("boost.words")} hint={t("count", { n: s.draft.blockedWords.length, max: limits.words })}><LineList value={s.draft.blockedWords} max={limits.words} itemMax={limits.word} onChange={blockedWords => set({ blockedWords })} /></Field>
    </Form>
    <Card title={t("boost.list", { n: data.booster.roles.length, max: source.limit })}>
      {data.booster.roles.length === 0 && <p className="text-sm text-white/50">{t("boost.empty")}</p>}
      {data.booster.roles.map(r => <Row key={r.userId} title={`@${nameOf(data.allRoles, r.roleId)}`}
        hint={[`@${r.userName ?? r.userId}`, r.linked && t("boost.linked"), r.shared > 0 && t("boost.shared", { n: r.shared })].filter(Boolean).join(" · ")}>
        <ActionButton danger icon="delete" confirm={t("boost.removeConfirm")} run={() => act("boosterRemove", { userId: r.userId })}>{t("boost.remove")}</ActionButton>
      </Row>)}
      <ActionButton confirm={t("boost.cleanupConfirm")} run={() => act("boosterCleanup")}>{t("boost.cleanup")}</ActionButton>
    </Card>
    <Card title={t("boost.link")} hint={t("boost.linkHint")}>
      <Field label={t("boost.member")}><IdList max={1} value={users} onChange={setUsers} /></Field>
      <RolePick data={data} value={roleId} onChange={setRole} />
      <ActionButton icon="add" run={async () => {
        if (!users[0] || !roleId) return t("need")
        const issue = await act("boosterLink", { userId: users[0], roleId })
        if (!issue) { setUsers([]); setRole(null) }
        return issue
      }}>{t("boost.linkButton")}</ActionButton>
    </Card>
  </>
}
