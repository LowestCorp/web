"use client"

import { useState } from "react"
import { ArrowUpRight, Check, Hash, LayoutDashboard, Loader2, MessagesSquare, Settings2, Users } from "lucide-react"
import { saveSettings } from "@/app/dashboard/actions"
import { GuildIcon, type Guild } from "./account"
import { site } from "@/lib/site"

export type Settings = {
  id: string
  prefix: string
  memberCount: number
  channels: { id: string; name: string }[]
  welcome?: { enabled: boolean; channelId: string | null; message: string }
}

const sections = [
  { id: "Overview", icon: LayoutDashboard },
  { id: "General", icon: Settings2 },
  { id: "Welcome", icon: MessagesSquare },
] as const
type Tab = typeof sections[number]["id"]
const input = "w-full rounded-xl border border-white/10 bg-[#0b0911] p-3 text-sm outline-none focus:border-brand-400"
const card = "rounded-2xl border border-white/[.08] bg-[#110e19]/90 p-5 sm:p-7"

export function SettingsPanel({ guild, settings }: { guild: Guild; settings: Settings }) {
  const [tab, setTab] = useState<Tab>("Overview")
  const [prefix, setPrefix] = useState(settings.prefix)
  const [welcome, setWelcome] = useState(settings.welcome)
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<string | null>()
  const select = (next: Tab) => { setTab(next); setResult(undefined) }
  const dirty = tab === "General" ? prefix !== settings.prefix : JSON.stringify(welcome) !== JSON.stringify(settings.welcome)

  async function save() {
    setBusy(true)
    setResult(undefined)
    try {
      const issue = await saveSettings(guild.id, tab === "General" ? { prefix } : { welcome })
      if (!issue && tab === "Welcome" && !welcome?.enabled)
        setWelcome({ enabled: false, channelId: null, message: "" })
      setResult(issue)
    } catch {
      setResult("Connection interrupted. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  return <div className="grid items-start gap-6 md:grid-cols-[240px_minmax(0,1fr)]">
    <aside className="min-w-0 rounded-2xl border border-white/[.08] bg-[#100d18] p-3">
      <div className="mb-3 flex items-center gap-3 border-b border-white/10 px-2 pb-5 pt-2">
        <GuildIcon guild={guild} />
        <div className="min-w-0"><h1 className="truncate font-display font-semibold">{guild.name}</h1><span className="text-xs text-white/50">Server settings</span></div>
      </div>
      <nav aria-label="Server settings" className="flex gap-1 overflow-x-auto md:flex-col">
        {sections.filter(s => s.id !== "Welcome" || welcome).map(({ id, icon: Icon }) =>
          <button key={id} disabled={busy} aria-pressed={tab === id} onClick={() => select(id)}
            className="flex items-center gap-2 rounded-xl px-3 py-3 text-sm text-white/60 hover:bg-white/5 hover:text-white aria-pressed:bg-brand-500/20 aria-pressed:text-brand-200">
            <Icon size={17} />{id}
          </button>)}
      </nav>
    </aside>
    <section className="min-w-0">
      <h2 className="mb-6 font-display text-3xl font-bold tracking-tight">{tab}</h2>
      {tab === "Overview" ? <>
        <div className="mb-5 grid gap-3 sm:grid-cols-3">
          {[
            { name: "Members", value: settings.memberCount?.toLocaleString("en-US") ?? "—", icon: Users },
            { name: "Text channels", value: settings.channels.length, icon: Hash },
            { name: "Prefix", value: settings.prefix, icon: Settings2 },
          ].map(({ name, value, icon: Icon }) => <div key={name} className={card}>
            <div className="flex items-center gap-2 text-sm text-white/60"><Icon className="text-brand-300" size={16} />{name}</div>
            <p className="mt-3 font-display text-3xl font-semibold">{value}</p>
          </div>)}
        </div>
        <div className={card}>
          <h3 className="mb-3 font-display text-lg font-semibold">Quick actions</h3>
          <button className="flex w-full items-center justify-between border-b border-white/10 py-4 text-sm hover:text-brand-200" onClick={() => select("General")}>Edit command prefix <Settings2 size={16} /></button>
          {welcome && <button className="flex w-full items-center justify-between border-b border-white/10 py-4 text-sm hover:text-brand-200" onClick={() => select("Welcome")}>Configure welcome messages <MessagesSquare size={16} /></button>}
          <a href={`https://discord.com/channels/${guild.id}`} className="flex items-center justify-between py-4 text-sm hover:text-brand-200">Open in Discord <ArrowUpRight size={16} /></a>
          <a href={site.docs} className="flex items-center justify-between text-sm hover:text-brand-200">Documentation <ArrowUpRight size={16} /></a>
        </div>
      </> : <form className={card} onSubmit={e => { e.preventDefault(); void save() }}>
        <fieldset disabled={busy} className="space-y-5">
          {tab === "General" ? <>
            <label className="block font-display text-lg font-semibold" htmlFor="prefix">Command prefix</label>
            <p className="text-sm leading-6 text-white/60">Use up to three characters without spaces. Prefix commands require Message Content access. Slash commands and mentions stay unchanged.</p>
            <input id="prefix" className={`${input} max-w-36 font-mono`} value={prefix} onChange={e => { setPrefix(e.target.value); setResult(undefined) }} maxLength={3} required pattern="\S+" />
            <div className="rounded-xl bg-brand-500/10 px-4 py-3 font-mono text-sm text-brand-200">{prefix}help voicemaster</div>
          </> : welcome && <>
            <label className="flex items-center justify-between gap-3 font-display text-lg font-semibold">Welcome new members
              <input type="checkbox" className="h-5 w-5 accent-brand-500" checked={welcome.enabled} onChange={e => { setWelcome({ ...welcome, enabled: e.target.checked }); setResult(undefined) }} />
            </label>
            {!welcome.enabled && settings.welcome?.enabled && <p className="text-sm text-amber-200">Saving will remove the welcome message and channel from this server.</p>}
            <label className="block text-sm">Channel
              <select disabled={!welcome.enabled} className={`${input} mt-2`} value={welcome.channelId || ""} required={welcome.enabled} onChange={e => { setWelcome({ ...welcome, channelId: e.target.value || null }); setResult(undefined) }}>
                <option value="">Choose a channel</option>
                {settings.channels.map(c => <option value={c.id} key={c.id}># {c.name}</option>)}
              </select>
            </label>
            <label className="block text-sm">Message
              <textarea disabled={!welcome.enabled} className={`${input} mt-2 min-h-32`} value={welcome.message} required={welcome.enabled} maxLength={6000} onChange={e => { setWelcome({ ...welcome, message: e.target.value }); setResult(undefined) }} />
            </label>
            <p className="text-xs leading-5 text-white/60">Use {"{user.mention}"} and {"{guild.name}"}. Delivery requires the Server Members intent.</p>
          </>}
        </fieldset>
        <div className="mt-6 flex flex-wrap items-center justify-end gap-4 border-t border-white/10 pt-5 text-sm">
          {result !== undefined && <span role="status" className={result ? "text-rose-300" : "text-emerald-300"}>{result || "Changes saved."}</span>}
          <button type="button" disabled={busy || !dirty} className="text-white/60 hover:text-white disabled:opacity-40" onClick={() => {
            if (tab === "General") setPrefix(settings.prefix)
            else setWelcome(settings.welcome)
            setResult(undefined)
          }}>Reset</button>
          <button disabled={busy || !dirty} className="flex items-center gap-2 rounded-xl bg-brand-500 px-4 py-2.5 font-medium hover:bg-brand-600 disabled:opacity-50">
            {busy ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}Save changes
          </button>
        </div>
      </form>}
    </section>
  </div>
}
