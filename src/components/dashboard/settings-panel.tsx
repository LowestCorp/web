"use client"

import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import {
  Check, Code2, DoorOpen, Gem, LayoutDashboard, Loader2, MessagesSquare,
  ScrollText, Settings2, ShieldAlert, Sparkles, Star, TrendingUp, UserPlus,
} from "lucide-react"
import { saveSettings } from "@/app/dashboard/actions"
import type { Guild } from "./account"
import { ChannelSelect, Field, MultiPick, Row, Switch } from "./ext/ui"
import { StaffRoles } from "./ext/setup"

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
    massJoin: { enabled: boolean; threshold: number; seconds: number }
    accountAge: { enabled: boolean; days: number }
    noAvatar: { enabled: boolean }
    action: "kick" | "ban" | "timeout"
    logChannel: string | null
  }
}
type LogKind = "messages" | "members" | "moderation" | "voice" | "server"
type Key = keyof Modules

export type Settings = {
  id: string
  prefix: string
  memberCount: number
  channels: { id: string; name: string }[]
  roles?: { id: string; name: string; color: string }[]
  intents?: { members: boolean; messageContent: boolean }
  welcome?: Message
  modules?: Modules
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

const info: Record<Key, string> = {
  welcome: "Greet new members in a channel of your choice.",
  goodbye: "Send a message when someone leaves the server.",
  boost: "Thank members who boost the server.",
  levels: "Reward activity with XP and level-up messages.",
  starboard: "Highlight the best messages with reactions.",
  autorole: "Give roles automatically to new members and bots.",
  antiraid: "Stop mass joins, new accounts and empty profiles.",
  logs: "Keep a record of what happens in the server.",
}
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
  if (key === "antiraid") return m.antiraid.massJoin.enabled || m.antiraid.accountAge.enabled || m.antiraid.noAvatar.enabled
  return (v as { enabled: boolean }).enabled
}

/** Editores de cada sistema. La pestaña la controla el marco del dashboard (DashboardShell). */
export function SettingsPanel({ guild, settings, tab, onSaved }: {
  guild: Guild
  settings: Settings
  tab: Exclude<Tab, "overview" | "assistant" | "developer">
  onSaved?: (modules: Modules & { prefix: string }) => void
}) {
  const initial = settings.modules ?? ({ welcome: settings.welcome } as Modules)
  const [saved, setSaved] = useState({ prefix: settings.prefix, ...initial })
  const [draft, setDraft] = useState(saved)
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<string | null>()

  const [section, setSection] = useState("General")
  const key = tab === "general" ? section === "Logging" ? "logs" : "prefix" : (tab as Key)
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
      setResult("Connection interrupted. Please try again.")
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
      <Row title={title} hint={info[k]}><Switch label={title} checked={m.enabled} onChange={enabled => set(k, { enabled })} /></Row>
      {!m.enabled && saved[k]?.enabled && required && <p className="text-sm text-amber-200">Saving will remove this message from the server.</p>}
      <Field label={k === "levels" ? "Level-up channel" : "Channel"}>
        {channelSelect(m.channelId, channelId => set(k, { channelId }), {
          disabled: !m.enabled, required: m.enabled && required, optional: k === "levels" ? "Same channel as the message" : undefined,
        })}
      </Field>
      <Field label="Message">
        <textarea disabled={!m.enabled} className={`${input} min-h-32`} value={m.message} required={m.enabled} maxLength={k === "levels" ? 2000 : 6000}
          onChange={e => set(k, { message: e.target.value })} />
      </Field>
      <p className="text-xs leading-5 text-white/50">Variables: {vars}</p>
    </>
  }

  const roleList = (which: "humans" | "bots") => {
    return <MultiPick options={roles} value={draft.autorole[which]} max={10} empty="No assignable roles. Move lowest higher."
      onChange={ids => set("autorole", { [which]: ids })} />
  }

  const num = (value: number, min: number, max: number, onChange: (v: number) => void, disabled = false) =>
    <input type="number" className={`${input} w-24 text-center`} min={min} max={max} value={value} disabled={disabled} required
      onChange={e => onChange(Math.max(min, Math.min(max, Number(e.target.value) || min)))} />

  function editor() {
    switch (tab) {
      case "general": return section === "Logging" ? <Field label="Moderation log">{channelSelect(draft.logs.moderation, moderation => set("logs", { moderation }), { optional: "Off" })}</Field> : <>
        <Row title="Command prefix" hint="Use up to three characters without spaces. Slash commands and mentions stay unchanged.">
        <input aria-label="Command prefix" id="prefix" className={`${input} max-w-36 font-mono`} value={draft.prefix} maxLength={3} required pattern="\S+"
          onChange={e => { setDraft(d => ({ ...d, prefix: e.target.value })); setResult(undefined) }} />
        </Row>
        <div className="rounded-xl bg-brand-500/10 px-4 py-3 font-mono text-sm text-brand-200">{draft.prefix}help voicemaster</div>
        {settings.intents && !settings.intents.messageContent && <p className="text-xs text-amber-200">Prefix commands are currently off for lowest. Use slash commands or mention the bot.</p>}
      </>
      case "welcome": return messageEditor("welcome", "Welcome new members", "{user.mention}, {user.name}, {guild.name}, {guild.count}")
      case "goodbye": return messageEditor("goodbye", "Goodbye messages", "{user.name}, {guild.name}, {guild.count}")
      case "boost": return messageEditor("boost", "Boost messages", "{user.mention}, {guild.name}, {guild.boost_count}, {boost.count}")
      case "levels": return messageEditor("levels", "Leveling", "{user.mention}, {level}")
      case "starboard": {
        const s = draft.starboard
        return <>
          <Row title="Starboard" hint={info.starboard}><Switch label="Starboard" checked={s.enabled} onChange={enabled => set("starboard", { enabled })} /></Row>
          <Field label="Channel">{channelSelect(s.channelId, channelId => set("starboard", { channelId }), { disabled: !s.enabled, required: s.enabled })}</Field>
          <div className="grid min-w-0 gap-5">
            <Field label="Emoji"><input className={`${input} w-24 text-center`} value={s.emoji} maxLength={40} required onChange={e => set("starboard", { emoji: e.target.value.trim() })} /></Field>
            <Field label="Reactions needed">{num(s.threshold, 1, 100, threshold => set("starboard", { threshold }))}</Field>
          </div>
          <Row title="Self star" hint="Count the author's own reaction."><Switch label="Self star" checked={s.selfStar} onChange={selfStar => set("starboard", { selfStar })} /></Row>
        </>
      }
      case "autorole": return <>
        <p className="text-sm text-white/60">{info.autorole} Up to 10 roles each. Only roles below lowest and below your highest role are listed.</p>
        {settings.intents && !settings.intents.members && <p className="text-xs text-amber-200">Autoroles need the Server Members intent to run.</p>}
        <div className="grid min-w-0 gap-5">
          <Field label={`Members (${draft.autorole.humans.length}/10)`}>{roleList("humans")}</Field>
          <Field label={`Bots (${draft.autorole.bots.length}/10)`}>{roleList("bots")}</Field>
        </div>
      </>
      case "logs": return <>
        <p className="text-sm text-white/60">{info.logs} Pick a channel for each type, or leave it off.</p>
        {LOGS.map(l => <Row key={l.id} title={l.label}>
          <div className="w-56 max-w-[55vw]">{channelSelect(draft.logs[l.id], v => set("logs", { [l.id]: v }), { optional: "Off" })}</div>
        </Row>)}
      </>
      case "antiraid": {
        const a = draft.antiraid
        return <>
          <p className="text-sm text-white/60">{info.antiraid}</p>
          <Row title="Mass join" hint={`Act when ${a.massJoin.threshold} members join within ${a.massJoin.seconds}s.`}>
            <Switch label="Mass join" checked={a.massJoin.enabled} onChange={enabled => set("antiraid", { massJoin: { ...a.massJoin, enabled } })} />
          </Row>
          <div className="grid min-w-0 gap-5">
            <Field label="Joins">{num(a.massJoin.threshold, 2, 100, threshold => set("antiraid", { massJoin: { ...a.massJoin, threshold } }), !a.massJoin.enabled)}</Field>
            <Field label="Seconds">{num(a.massJoin.seconds, 3, 300, seconds => set("antiraid", { massJoin: { ...a.massJoin, seconds } }), !a.massJoin.enabled)}</Field>
          </div>
          <Row title="New accounts" hint={`Accounts younger than ${a.accountAge.days} days.`}>
            <div className="flex items-center gap-3">
              {num(a.accountAge.days, 1, 365, days => set("antiraid", { accountAge: { ...a.accountAge, days } }), !a.accountAge.enabled)}
              <Switch label="New accounts" checked={a.accountAge.enabled} onChange={enabled => set("antiraid", { accountAge: { ...a.accountAge, enabled } })} />
            </div>
          </Row>
          <Row title="No avatar" hint="Accounts without a profile picture.">
            <Switch label="No avatar" checked={a.noAvatar.enabled} onChange={enabled => set("antiraid", { noAvatar: { enabled } })} />
          </Row>
          <div className="grid min-w-0 gap-5">
            <Field label="Action">
              <select className={input} value={a.action} onChange={e => set("antiraid", { action: e.target.value as Modules["antiraid"]["action"] })}>
                <option value="kick">Kick</option><option value="ban">Ban</option><option value="timeout">Timeout (24h)</option>
              </select>
            </Field>
            <Field label="Log channel">{channelSelect(a.logChannel, logChannel => set("antiraid", { logChannel }), { optional: "None" })}</Field>
          </div>
        </>
      }
    }
  }

  const current = tabs.find(t => t.id === tab)
  return <AnimatePresence mode="wait">
    <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">{current?.label}</h1>
        <p className="mt-1 text-sm text-white/45">{tab === "general" ? "Command prefix and basic settings for this server." : info[tab as Key]}</p>
      </div>
      {tab === "general" && settings.modules && <div className="mb-5 flex gap-2">{["General", "Roles", "Logging"].map(label => <button key={label} className={`rounded-full px-4 py-2 text-sm ${label === section ? "bg-white text-black" : "bg-white/5"}`} onClick={() => { setSection(label); setResult(undefined) }}>{label}</button>)}</div>}
      {tab === "general" && section === "Roles" ? <StaffRoles guildId={guild.id} /> : <form className={card} onSubmit={e => { e.preventDefault(); void save() }}>
        <fieldset disabled={busy} className="space-y-5">{editor()}</fieldset>
        <div className="mt-6 flex flex-wrap items-center justify-end gap-4 border-t border-white/[.06] pt-5 text-sm">
          <AnimatePresence>
            {result !== undefined && <motion.span initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} role="status"
              className={result ? "text-rose-300" : "text-emerald-300"}>{result || "Changes saved."}</motion.span>}
          </AnimatePresence>
          <button type="button" disabled={busy || !dirty} className="text-white/60 hover:text-white disabled:opacity-40"
            onClick={() => { setDraft(saved); setResult(undefined) }}>Reset</button>
          <button disabled={busy || !dirty} className="flex items-center gap-2 rounded-lg bg-white px-4 py-2 font-medium text-black transition hover:bg-white/85 active:scale-[.98] disabled:opacity-40">
            {busy ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}Save changes
          </button>
        </div>
      </form>}
    </motion.div>
  </AnimatePresence>
}
