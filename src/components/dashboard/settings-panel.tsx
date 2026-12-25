"use client"

import { useT } from "@/components/site/locale"
import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import {
  Check, Code2, DoorOpen, Gem, LayoutDashboard, Loader2, MessagesSquare,
  ScrollText, Settings2, ShieldAlert, Sparkles, Star, TrendingUp, UserPlus,
} from "lucide-react"
import { LOCALES } from "@/lib/i18n"
import { saveSettings } from "@/app/dashboard/actions"
import type { Guild } from "./account"
import { useServerMessage } from "./msg"
import { ChannelSelect, Field, MultiPick, Row, Switch } from "./ext/ui"
import { StaffRoles } from "./ext/setup"
import { SystemMessagesEditor } from "./system-messages"

type Message = { enabled: boolean; channelId: string | null; message: string }
type Modules = {
  welcome: Message
  goodbye: Message
  boost: Message
  autorole: { humans: string[]; bots: string[] }
  logs: Record<LogKind, string | null>
  levels: Message
  starboard: { enabled: boolean; channelId: string | null; emoji: string; threshold: number; selfStar: boolean }
  antiraid: {
    // Los campos opcionales solo llegan de un bot actualizado: sin ellos no se muestran ni se envían.
    massJoin: { enabled: boolean; threshold: number; seconds: number; lock?: boolean; punish?: boolean; action?: RaidAction | null }
    accountAge: { enabled: boolean; days: number; action?: RaidAction | null }
    noAvatar: { enabled: boolean; action?: RaidAction | null }
    honeypot?: { channelIds: string[]; punishments: Record<string, TrapAction> }
    logOff?: string[]
    action: RaidAction
    logChannel: string | null
  }
}
type RaidAction = "kick" | "ban" | "timeout"
type TrapAction = "softban" | "ban" | "jail"
type LogKind = "messages" | "members" | "moderation" | "voice" | "server"
type Key = keyof Modules
export type SystemMessage = { channelId: string; channelName: string | null; message: string; selfDestruct: number; pingable: boolean }
export type SystemMessageLists = Record<"welcome" | "goodbye" | "boost", { limit: number; items: SystemMessage[] }>
export type SystemMessages = { lists: SystemMessageLists; mentionEveryone: boolean }
const RAID_LOGS = ["massjoin", "age", "avatar", "honeypot", "joinalert", "lockalert", "removalalert"]

export type Settings = {
  id: string
  prefix: string
  language?: string
  memberCount: number
  channels: { id: string; name: string }[]
  roles?: { id: string; name: string; color: string }[]
  intents?: { members: boolean; messageContent: boolean }
  welcome?: Message
  modules?: Modules
  // Solo de un bot actualizado: sin ellos se usa el editor de un solo mensaje.
  mentionEveryone?: boolean
  systemMessages?: SystemMessageLists
}

export const tabs = [
  { id: "overview", label: "Overview", icon: LayoutDashboard, group: "Server" },
  { id: "general", label: "General", icon: Settings2, group: "Server" },
  { id: "welcome", label: "Messages", icon: MessagesSquare, group: "Configuration" },
  { id: "goodbye", label: "Goodbye", icon: DoorOpen, group: "Configuration" },
  { id: "boost", label: "Boosts", icon: Gem, group: "Configuration" },
  { id: "levels", label: "Levels", icon: TrendingUp, group: "Configuration" },
  { id: "starboard", label: "Starboard", icon: Star, group: "Configuration" },
  { id: "autorole", label: "Autoroles", icon: UserPlus, group: "Configuration" },
  { id: "antiraid", label: "Join Gate / Antiraid", icon: ShieldAlert, group: "Security" },
  { id: "logs", label: "Logging", icon: ScrollText, group: "Configuration" },
  { id: "assistant", label: "Assistant", icon: Sparkles, group: "Tools" },
  { id: "developer", label: "Developer API", icon: Code2, group: "Integrations" },
] as const
export type Tab = typeof tabs[number]["id"]
export type { Key, Modules }

const LOGS: { id: LogKind; label: string }[] = [
  { id: "messages", label: "Messages" }, { id: "members", label: "Members" }, { id: "moderation", label: "Moderation" },
  { id: "voice", label: "Voice" }, { id: "server", label: "Server" },
]

const input = "w-full rounded-xl border border-white/10 bg-[#0b0911] p-3 text-sm outline-none transition focus:border-brand-400 disabled:opacity-50"
const card = "rounded-2xl border border-white/[.06] bg-[#111014] p-5 sm:p-7"

export function isOn(key: Key, m: Modules) {
  const v = m[key]
  if (key === "autorole") return m.autorole.humans.length + m.autorole.bots.length > 0
  if (key === "logs") return Object.values(m.logs).some(Boolean)
  if (key === "antiraid") return m.antiraid.massJoin.enabled || m.antiraid.accountAge.enabled || m.antiraid.noAvatar.enabled || !!m.antiraid.honeypot?.channelIds.length
  return (v as { enabled: boolean }).enabled
}

/** Editores de cada sistema. La pestaña la controla el marco del dashboard (DashboardShell). */
export function SettingsPanel({ guild, settings, tab, onSaved }: {
  guild: Guild
  settings: Settings
  tab: Exclude<Tab, "overview" | "assistant" | "developer">
  onSaved?: (modules: Modules & { prefix: string; language?: string }) => void
}) {
  const initial = settings.modules ?? ({ welcome: settings.welcome } as Modules)
  const [saved, setSaved] = useState({ prefix: settings.prefix, language: settings.language ?? "en", ...initial })
  const [draft, setDraft] = useState(saved)
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<string | null>()

  const [section, setSection] = useState("General")
  const t = useT()
  const serverMessage = useServerMessage()
  const [field, setField] = useState<"prefix" | "language">("prefix")
  const key = tab === "general" ? section === "Logging" ? "logs" : field : (tab as Key)
  const dirty = JSON.stringify(draft[key]) !== JSON.stringify(saved[key])
  const channels = settings.channels
  const roles = settings.roles ?? []

  // Al cambiar de sección se descartan los cambios sin guardar.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { setDraft(saved); setResult(undefined) }, [tab])

  function set<K extends Key>(k: K, value: Partial<Modules[K]>) {
    setDraft(d => ({ ...d, [k]: { ...(d[k] as object), ...value } }))
    setResult(undefined)
  }

  async function save() {
    setBusy(true)
    setResult(undefined)
    try {
      const issue = await saveSettings(guild.id, { [key]: draft[key] })
      if (!issue) {
        const next = { ...saved, [key]: draft[key] }
        setSaved(next)
        onSaved?.(next)
      }
      setResult(issue)
    } catch {
      setResult(t("set.interrupted"))
    } finally {
      setBusy(false)
    }
  }

  const channelSelect = (value: string | null, onChange: (v: string | null) => void, opts: { disabled?: boolean; optional?: string; required?: boolean } = {}) =>
    <ChannelSelect {...opts} channels={channels} value={value} onChange={onChange} />

  const messageEditor = (k: "welcome" | "goodbye" | "boost" | "levels", title: string, vars: string) => {
    const m = draft[k]
    const required = k !== "levels"
    return <>
      <Row title={title} hint={t(`info.${k}`)}><Switch label={title} checked={m.enabled} onChange={enabled => set(k, { enabled })} /></Row>
      {!m.enabled && saved[k]?.enabled && required && <p className="text-sm text-amber-200">{t("set.willRemove")}</p>}
      <Field label={t(k === "levels" ? "set.levelChannel" : "set.channel")}>
        {channelSelect(m.channelId, channelId => set(k, { channelId }), {
          disabled: !m.enabled, required: m.enabled && required, optional: k === "levels" ? t("set.sameChannel") : undefined,
        })}
      </Field>
      <Field label={t("set.message")}>
        <textarea disabled={!m.enabled} className={`${input} min-h-32`} value={m.message} required={m.enabled} maxLength={k === "levels" ? 2000 : 6000}
          onChange={e => set(k, { message: e.target.value })} />
      </Field>
      <p className="text-xs leading-5 text-white/50">{t("set.variables")}: {vars}</p>
    </>
  }

  const roleList = (which: "humans" | "bots") => {
    return <MultiPick options={roles} value={draft.autorole[which]} max={20 - draft.autorole[which === "humans" ? "bots" : "humans"].length} empty={t("set.noRoles")}
      onChange={ids => set("autorole", { [which]: ids })} />
  }

  const num = (value: number, min: number, max: number, onChange: (v: number) => void, disabled = false) =>
    <input type="number" className={`${input} w-24 text-center`} min={min} max={max} value={value} disabled={disabled} required
      onChange={e => onChange(Math.max(min, Math.min(max, Number(e.target.value) || min)))} />

  const actions = <>
    <option value="kick">{t("set.kick")}</option><option value="ban">{t("set.ban")}</option><option value="timeout">{t("set.timeout")}</option>
  </>
  /** Per-module punishment; "" means the general one. */
  const ownAction = (value: RaidAction | null | undefined, onChange: (v: RaidAction | null) => void) =>
    value !== undefined && <Field label={t("set.action")}>
      <select className={input} value={value ?? ""} onChange={e => onChange((e.target.value || null) as RaidAction | null)}>
        <option value="">{t("set.defaultAction")}</option>{actions}
      </select>
    </Field>

  function editor() {
    switch (tab) {
      case "general": return section === "Logging" ? <Field label={t("set.modLog")}>{channelSelect(draft.logs.moderation, moderation => set("logs", { moderation }), { optional: t("set.off") })}</Field> : <>
        <Row title={t("set.prefix")} hint={t("set.prefixHint")}>
        <input aria-label={t("set.prefix")} id="prefix" className={`${input} max-w-36 font-mono`} value={draft.prefix} maxLength={3} required pattern="\S+"
          onChange={e => { setDraft(d => ({ ...d, language: saved.language, prefix: e.target.value })); setField("prefix"); setResult(undefined) }} />
        </Row>
        <div className="rounded-xl bg-brand-500/10 px-4 py-3 font-mono text-sm text-brand-200">{draft.prefix}help voicemaster</div>
        {settings.language && <Row title={t("set.botLanguage")} hint={t("set.botLanguageHint")}>
          <select aria-label={t("set.botLanguage")} className={`${input} max-w-44`} value={draft.language}
            onChange={e => { setDraft(d => ({ ...d, prefix: saved.prefix, language: e.target.value })); setField("language"); setResult(undefined) }}>
            {Object.entries(LOCALES).map(([id, dict]) => <option key={id} value={id}>{dict["language.name"]}</option>)}
          </select>
        </Row>}
        {settings.intents && !settings.intents.messageContent && <p className="text-xs text-amber-200">{t("set.prefixOff")}</p>}
      </>
      case "welcome": return messageEditor("welcome", t("set.welcome"), "{user.mention}, {user.name}, {guild.name}, {guild.count}")
      case "goodbye": return messageEditor("goodbye", t("set.goodbye"), "{user.name}, {guild.name}, {guild.count}")
      case "boost": return messageEditor("boost", t("set.boost"), "{user.mention}, {guild.name}, {guild.boost_count}, {boost.count}")
      case "levels": return messageEditor("levels", t("set.leveling"), "{user.mention}, {level}")
      case "starboard": {
        const s = draft.starboard
        return <>
          <Row title="Starboard" hint={t("info.starboard")}><Switch label="Starboard" checked={s.enabled} onChange={enabled => set("starboard", { enabled })} /></Row>
          <Field label={t("set.channel")}>{channelSelect(s.channelId, channelId => set("starboard", { channelId }), { disabled: !s.enabled, required: s.enabled })}</Field>
          <div className="grid min-w-0 gap-5">
            <Field label="Emoji"><input className={`${input} w-24 text-center`} value={s.emoji} maxLength={40} required onChange={e => set("starboard", { emoji: e.target.value.trim() })} /></Field>
            <Field label={t("set.reactions")}>{num(s.threshold, 1, 100, threshold => set("starboard", { threshold }))}</Field>
          </div>
          <Row title={t("set.selfStar")} hint={t("set.selfStarHint")}><Switch label={t("set.selfStar")} checked={s.selfStar} onChange={selfStar => set("starboard", { selfStar })} /></Row>
        </>
      }
      case "autorole": return <>
        <p className="text-sm text-white/60">{t("info.autorole")} {t("set.autoroleLimit")}</p>
        {settings.intents && !settings.intents.members && <p className="text-xs text-amber-200">{t("set.autoroleIntent")}</p>}
        <div className="grid min-w-0 gap-5">
          <Field label={`${t("set.members")} (${draft.autorole.humans.length})`}>{roleList("humans")}</Field>
          <Field label={`Bots (${draft.autorole.bots.length})`}>{roleList("bots")}</Field>
        </div>
      </>
      case "logs": return <>
        <p className="text-sm text-white/60">{t("info.logs")} {t("set.pickLogs")}</p>
        {LOGS.map(l => <Row key={l.id} title={t(`log.${l.id}`)}>
          <div className="w-56 max-w-[55vw]">{channelSelect(draft.logs[l.id], v => set("logs", { [l.id]: v }), { optional: t("set.off") })}</div>
        </Row>)}
      </>
      case "antiraid": {
        const a = draft.antiraid
        return <>
          <p className="text-sm text-white/60">{t("info.antiraid")}</p>
          <Row title={t("set.massJoin")} hint={t("set.massJoinHint", { count: a.massJoin.threshold, seconds: a.massJoin.seconds })}>
            <Switch label={t("set.massJoin")} checked={a.massJoin.enabled} onChange={enabled => set("antiraid", { massJoin: { ...a.massJoin, enabled } })} />
          </Row>
          <div className="grid min-w-0 gap-5">
            <Field label={t("set.joins")}>{num(a.massJoin.threshold, 2, 100, threshold => set("antiraid", { massJoin: { ...a.massJoin, threshold } }), !a.massJoin.enabled)}</Field>
            <Field label={t("set.seconds")}>{num(a.massJoin.seconds, 3, 300, seconds => set("antiraid", { massJoin: { ...a.massJoin, seconds } }), !a.massJoin.enabled)}</Field>
            {ownAction(a.massJoin.action, action => set("antiraid", { massJoin: { ...a.massJoin, action } }))}
          </div>
          {a.massJoin.lock !== undefined && <Row title={t("set.raidLock")} hint={t("set.raidLockHint")}>
            <Switch label={t("set.raidLock")} checked={a.massJoin.lock} onChange={lock => set("antiraid", { massJoin: { ...a.massJoin, lock } })} />
          </Row>}
          {a.massJoin.punish !== undefined && <Row title={t("set.raidPunish")} hint={t("set.raidPunishHint")}>
            <Switch label={t("set.raidPunish")} checked={a.massJoin.punish} onChange={punish => set("antiraid", { massJoin: { ...a.massJoin, punish } })} />
          </Row>}
          <Row title={t("set.newAccounts")} hint={t("set.newAccountsHint", { days: a.accountAge.days })}>
            <div className="flex items-center gap-3">
              {num(a.accountAge.days, 1, 365, days => set("antiraid", { accountAge: { ...a.accountAge, days } }), !a.accountAge.enabled)}
              <Switch label={t("set.newAccounts")} checked={a.accountAge.enabled} onChange={enabled => set("antiraid", { accountAge: { ...a.accountAge, enabled } })} />
            </div>
          </Row>
          {ownAction(a.accountAge.action, action => set("antiraid", { accountAge: { ...a.accountAge, action } }))}
          <Row title={t("set.noAvatar")} hint={t("set.noAvatarHint")}>
            <Switch label={t("set.noAvatar")} checked={a.noAvatar.enabled} onChange={enabled => set("antiraid", { noAvatar: { ...a.noAvatar, enabled } })} />
          </Row>
          {ownAction(a.noAvatar.action, action => set("antiraid", { noAvatar: { ...a.noAvatar, action } }))}
          {a.honeypot && <div className="grid min-w-0 gap-5">
            <Field label={`${t("set.honeypot")} (${a.honeypot.channelIds.length}/5)`}>
              <MultiPick options={channels} value={a.honeypot.channelIds} max={5} empty={t("set.none")}
                onChange={channelIds => set("antiraid", { honeypot: { channelIds, punishments: Object.fromEntries(channelIds.map(id => [id, a.honeypot!.punishments[id] ?? "softban"])) } })} />
            </Field>
            <p className="text-xs text-white/50">{t("set.honeypotHint")}</p>
            {a.honeypot.channelIds.map(id => {
              const name = `#${channels.find(c => c.id === id)?.name ?? id}`
              return <Row key={id} title={name}>
                <select aria-label={name} className={`${input} max-w-44`} value={a.honeypot!.punishments[id] ?? "softban"}
                  onChange={e => set("antiraid", { honeypot: { ...a.honeypot!, punishments: { ...a.honeypot!.punishments, [id]: e.target.value as TrapAction } } })}>
                  <option value="softban">{t("set.softban")}</option><option value="ban">{t("set.ban")}</option><option value="jail">{t("set.jail")}</option>
                </select>
              </Row>
            })}
          </div>}
          <div className="grid min-w-0 gap-5">
            <Field label={t("set.action")}>
              <select className={input} value={a.action} onChange={e => set("antiraid", { action: e.target.value as RaidAction })}>{actions}</select>
            </Field>
            <Field label={t("set.logChannel")}>{channelSelect(a.logChannel, logChannel => set("antiraid", { logChannel }), { optional: t("set.none") })}</Field>
          </div>
          {a.logOff && <Field label={t("set.logModules")}>
            <MultiPick options={RAID_LOGS.map(id => ({ id, name: t(`set.raidLog.${id}`) }))} value={RAID_LOGS.filter(id => !a.logOff!.includes(id))} max={RAID_LOGS.length} empty={t("set.none")}
              onChange={on => set("antiraid", { logOff: RAID_LOGS.filter(id => !on.includes(id)) })} />
            <p className="mt-1 text-xs text-white/50">{t("set.logModulesHint")}</p>
          </Field>}
        </>
      }
    }
  }

  const current = tabs.find(x => x.id === tab)
  const listKind = settings.systemMessages && (tab === "welcome" || tab === "goodbye" || tab === "boost") ? tab : null
  const moduleSaved = <K extends "welcome" | "goodbye" | "boost">(k: K, value: Modules[K]) => {
    const next = { ...saved, [k]: value }
    setSaved(next)
    setDraft(next)
    onSaved?.(next)
  }
  return <AnimatePresence mode="wait">
    <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">{current && t(`tab.${current.id}`)}</h1>
        <p className="mt-1 text-sm text-white/45">{tab === "general" ? t("set.generalHint") : t(`info.${tab}`)}</p>
      </div>
      {tab === "general" && settings.modules && <div className="mb-5 flex gap-2">{["General", "Roles", "Logging"].map(label => <button key={label} className={`rounded-full px-4 py-2 text-sm ${label === section ? "bg-white text-black" : "bg-white/5"}`} onClick={() => { setSection(label); setResult(undefined) }}>{t(`section.${label}`)}</button>)}</div>}
      {listKind ? <SystemMessagesEditor key={listKind} guildId={guild.id} kind={listKind} channels={channels}
        initial={{ lists: settings.systemMessages!, mentionEveryone: Boolean(settings.mentionEveryone) }} onModule={value => moduleSaved(listKind, value)} />
      : tab === "general" && section === "Roles" ? <StaffRoles guildId={guild.id} /> : <form className={card} onSubmit={e => { e.preventDefault(); void save() }}>
        <fieldset disabled={busy} className="space-y-5">{editor()}</fieldset>
        <div className="mt-6 flex flex-wrap items-center justify-end gap-4 border-t border-white/[.06] pt-5 text-sm">
          <AnimatePresence>
            {result !== undefined && <motion.span initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} role="status"
              className={result ? "text-rose-300" : "text-emerald-300"}>{result ? serverMessage(result) : t("set.saved")}</motion.span>}
          </AnimatePresence>
          <button type="button" disabled={busy || !dirty} className="text-white/60 hover:text-white disabled:opacity-40"
            onClick={() => { setDraft(saved); setResult(undefined) }}>{t("set.reset")}</button>
          <button disabled={busy || !dirty} className="flex items-center gap-2 rounded-lg bg-white px-4 py-2 font-medium text-black transition hover:bg-white/85 active:scale-[.98] disabled:opacity-40">
            {busy ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}{t("set.save")}
          </button>
        </div>
      </form>}
    </motion.div>
  </AnimatePresence>
}
