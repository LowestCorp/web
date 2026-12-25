"use client"

import { useMessages, useT } from "@/components/site/locale"
import { dashMessages } from "@/lib/i18n/areas/dashcore"
import { useServerMessage } from "./msg"
import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { UserMenu } from "./user-menu"
import { LanguageSelect } from "@/components/site/locale"
import { AnimatePresence, motion } from "framer-motion"
import { ChevronsUpDown, LayoutGrid, Loader2, Menu, Search, Server, X } from "lucide-react"
import { Logo } from "@/components/site/settings"
import { cn } from "@/lib/utils"
import { GuildIcon, type Guild, type Identity } from "./account"
import dynamic from "next/dynamic"
import { SettingsPanel, isOn, tabs, type Key, type Modules, type Settings, type Tab } from "./settings-panel"
import { loadActivity } from "./activity"
import { ExtPanel, extTabs, isExtTab, type ExtTab } from "./ext"

const Skeleton = () => <div className="h-64 animate-pulse rounded-2xl bg-white/[.04]" />
const Overview = dynamic(() => import("./overview").then(m => m.Overview), { loading: Skeleton })
const Assistant = dynamic(() => import("./assistant").then(m => m.Assistant), { loading: Skeleton })
const Developer = dynamic(() => import("./developer").then(m => m.Developer), { loading: Skeleton })
const Leveling = dynamic(() => import("./ext/leveling").then(m => m.Leveling), { loading: Skeleton })
const Board = dynamic(() => import("./ext/boards").then(m => m.Board), { loading: Skeleton })

type AnyTab = Tab | ExtTab
type NavItem = { id: AnyTab; label: string; icon: typeof Server; group: string; keywords?: string }
const allTabs: NavItem[] = [...tabs, ...extTabs]
// Orden de los grupos de la barra lateral.
const GROUP_ORDER = ["Server", "Security", "Configuration", "Integrations", "Tools"]

function ServerSwitcher({ guild, guilds }: { guild: Guild; guilds: Guild[] }) {
  const [open, setOpen] = useState(false)
  const [installed, setInstalled] = useState<string[] | null>(null)
  const ref = useRef<HTMLDivElement>(null)
  const t = useT()
  // La lista de servidores con lowest se pide al abrir el selector, no al cargar la página.
  useEffect(() => {
    if (!open || installed) return
    fetch("/dashboard/installed", { cache: "no-store" })
      .then(r => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d: { ids: string[] }) => setInstalled(d.ids))
      .catch(() => setInstalled([]))
  }, [open, installed])
  const list = installed ? guilds.filter(g => installed.includes(g.id) || g.id === guild.id) : guilds.filter(g => g.id === guild.id)
  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    window.addEventListener("mousedown", close)
    return () => window.removeEventListener("mousedown", close)
  }, [open])

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        className="flex w-full items-center gap-3 rounded-xl border border-white/[.07] bg-white/[.03] p-2.5 text-left transition hover:bg-white/[.06]"
      >
        <span className="[&>*]:!h-10 [&>*]:!w-10 [&>*]:!rounded-lg"><GuildIcon guild={guild} /></span>
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block text-[11px] text-white/45">{t("dash.server")}</span>
          <span className="block truncate text-sm font-semibold">{guild.name}</span>
        </span>
        <ChevronsUpDown size={15} className="text-white/40" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.14 }}
            className="absolute inset-x-0 top-full z-30 mt-2 max-h-80 overflow-y-auto rounded-xl border border-white/10 bg-[#141317] p-1.5 shadow-2xl"
          >
            {!installed && <p className="flex items-center gap-2 px-2 py-2 text-xs text-white/45"><Loader2 size={13} className="animate-spin" />{t("dash.loading")}</p>}
            {list.map(g => (
              <Link
                key={g.id}
                href={`/dashboard/${g.id}`}
                prefetch={false}
                className={cn("flex items-center gap-2.5 rounded-lg px-2 py-2 text-sm transition hover:bg-white/[.06]", g.id === guild.id && "bg-white/[.06]")}
              >
                <span className="[&>*]:!h-7 [&>*]:!w-7 [&>*]:!rounded-md [&>*]:!text-xs"><GuildIcon guild={g} /></span>
                <span className="truncate">{g.name}</span>
              </Link>
            ))}
            <Link href="/dashboard" prefetch={false} className="mt-1 flex items-center gap-2.5 border-t border-white/[.06] px-2 pb-1 pt-2.5 text-sm text-white/60 hover:text-white">
              <LayoutGrid size={15} /> {t("dash.allServers")}
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Sidebar({ guild, guilds, user, tab, onTab, modules }: {
  guild: Guild; guilds: Guild[]; user: Identity; tab: AnyTab; onTab: (t: AnyTab) => void; modules: Modules | null
}) {
  const t = useT()
  const d = useMessages(dashMessages)
  const [query, setQuery] = useState("")
  const q = query.trim().toLowerCase()
  const visible = allTabs
    .filter(x => !["goodbye", "boost"].includes(x.id) || q)
    .filter(x => modules || ["overview", "general", "welcome", "developer"].includes(x.id))
    .filter(x => !q || `${x.label} ${t(`tab.${x.id}`)} ${x.group} ${x.id} ${x.keywords ?? ""}`.toLowerCase().includes(q))
  const groups = [...new Set(visible.map(x => x.group))].sort((a, b) => GROUP_ORDER.indexOf(a) - GROUP_ORDER.indexOf(b))
  return (
    <div className="flex h-full flex-col">
      <Link href="/" className="flex items-center gap-2.5 px-2 pb-5 pt-1 text-lg font-semibold">
        <Logo size={28} /> lowest
      </Link>
      <ServerSwitcher guild={guild} guilds={guilds} />
      <label className="relative mt-4 block">
        <span className="sr-only">{t("dash.searchSections")}</span>
        <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
        <input
          type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder={t("dash.search")} maxLength={40}
          className="w-full rounded-lg border border-white/[.07] bg-white/[.03] py-2 pl-8 pr-3 text-sm outline-none placeholder:text-white/35 focus:border-white/20"
        />
      </label>
      <nav aria-label={d("shell.dashboard")} className="-mx-1 mt-2 flex-1 overflow-y-auto px-1 pb-4">
        {groups.length === 0 && <p className="px-3 py-4 text-sm text-white/40">{t("dash.noSections")}</p>}
        {groups.map(group => (
          <div key={group} className="mt-4 first:mt-2">
            <p className="px-3 pb-1.5 text-xs font-medium text-white/40">{t(`group.${group}`)}</p>
            {visible.filter(x => x.group === group).map(({ id, icon: Icon }) => {
              const active = tab === id || (!q && id === "welcome" && (tab === "goodbye" || tab === "boost"))
              const on = modules && Object.hasOwn(modules, id) ? isOn(id as Key, modules) : null
              return (
                <button
                  key={id}
                  onClick={() => onTab(id)}
                  aria-current={active ? "page" : undefined}
                  className={cn("relative flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[14px] transition-colors", active ? "text-white" : "text-white/55 hover:text-white")}
                >
                  {active && <motion.span layoutId="dash-nav" className="absolute inset-0 rounded-lg bg-brand-500/20" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
                  <Icon size={16} className="relative" />
                  <span className="relative">{t(`tab.${id}`)}</span>
                  {on !== null && <span className={cn("relative ml-auto h-1.5 w-1.5 rounded-full", on ? "bg-emerald-400" : "bg-white/15")} />}
                </button>
              )
            })}
          </div>
        ))}
      </nav>
      <LanguageSelect className="mb-2" />
      <UserMenu user={user} />
    </div>
  )
}

export function DashboardShell({ initialRange, guild, guilds, user, settings, error }: {
  initialRange?: string; guild: Guild; guilds: Guild[]; user: Identity; settings: Settings | null; error?: string
}) {
  const t = useT()
  const d = useMessages(dashMessages)
  const serverMessage = useServerMessage()
  const [tab, setTab] = useState<AnyTab>("overview")
  const [mobile, setMobile] = useState(false)
  // Ajustes vivos: lo guardado sigue ahí aunque el panel se vuelva a montar al cambiar de sección.
  const [live, setLive] = useState(settings)
  const modules = live?.modules ?? null
  const saved = (next: Modules & { prefix: string; language?: string }) => {
    const { prefix, language, ...rest } = next
    setLive(s => s && { ...s, prefix, language: language && s.language ? language : s.language, modules: s.modules ? { ...s.modules, ...rest } : s.modules, welcome: rest.welcome ?? s.welcome })
  }
  // Ask for the statistics while the overview chunk is still on its way.
  useEffect(() => {
    if (settings) loadActivity(guild.id, initialRange ?? "week").catch(() => {})
    // Only on first load; the overview handles range changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guild.id])
  const select = (next: AnyTab) => { setTab(next); setMobile(false) }
  const current = allTabs.find(x => x.id === tab)
  const label = current && t(`tab.${current.id}`)
  const related: [AnyTab, string][][] = [
    [["setup-access", "Staff & access"], ["aliases", "Aliases"], ["setup-channels", "Channels"], ["autoresponder", "Autoresponder"]],
    [["welcome", "Welcome"], ["goodbye", "Goodbye"], ["boost", "Boosts"], ["joindm", "Join DM"]],
    [["levels", "General"], ["levels-xp", "Level Rewards"], ["levels-roles", "Role restore"], ["reactions", "Reaction Roles"], ["button-roles", "Button Roles"], ["dropdown-roles", "Dropdown Roles"], ["sticky-roles", "Sticky Roles"], ["boosters", "Boosters"]],
    [["security", "Antinuke"], ["antiraid", "Join Gate"], ["permissions", "Fake Permissions"]],
  ]
  const pills = modules && related.find(group => group.some(([id]) => tab === id))

  useEffect(() => {
    document.body.style.overflow = mobile ? "hidden" : ""
    return () => { document.body.style.overflow = "" }
  }, [mobile])

  const sidebar = <Sidebar guild={guild} guilds={guilds} user={user} tab={tab} onTab={select} modules={modules} />

  return (
    <div className="flex min-h-[100svh] bg-[#0a090c] text-white">
      <aside className="sticky top-0 hidden h-[100svh] w-[250px] shrink-0 border-r border-white/[.05] p-4 lg:block">{sidebar}</aside>

      <AnimatePresence>
        {mobile && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-black/60 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobile(false)} />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 w-[270px] border-r border-white/[.06] bg-[#0d0c10] p-4 lg:hidden"
              initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }} transition={{ type: "spring", stiffness: 380, damping: 38 }}
            >
              <button onClick={() => setMobile(false)} className="absolute right-3 top-3 rounded-lg p-2 text-white/50 hover:text-white" aria-label={t("header.closeMenu")}><X size={18} /></button>
              {sidebar}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-white/[.05] bg-[#0a090c]/95 px-4 sm:px-6">
          <button onClick={() => setMobile(true)} className="rounded-lg p-1.5 text-white/60 hover:text-white lg:hidden" aria-label={t("header.openMenu")}><Menu size={18} /></button>
          <nav aria-label={d("shell.breadcrumb")} className="flex min-w-0 items-center gap-2 text-sm">
            <span className="flex items-center gap-1.5 text-white/45"><Server size={14} /> {current && t(`group.${current.group}`)}</span>
            <span className="text-white/20">/</span>
            <span className="truncate font-medium">{label}</span>
          </nav>
        </header>

        <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-8 sm:px-8 lg:px-12">
          {pills && <div className="mb-6 flex flex-wrap gap-1.5">
            {pills.map(([id, text]) => <button key={id} aria-pressed={tab === id} onClick={() => select(id)}
              className={cn("rounded-full px-4 py-2 text-sm transition", tab === id ? "bg-brand-500/25 text-brand-100" : "bg-white/[.04] text-white/60 hover:bg-white/10")}>{t(`pill.${id}`) === `pill.${id}` ? text : t(`pill.${id}`)}</button>)}
          </div>}
          {!live ? (
            <section className="rounded-2xl border border-white/[.06] bg-[#111014] p-8">
              <h1 className="text-2xl font-semibold">{guild.name}</h1>
              <p className="my-4 text-white/60">{error && serverMessage(error)}</p>
              <a className="text-brand-200 underline" href={`/dashboard/${guild.id}`}>{t("common.retry")}</a>
            </section>
          ) : tab === "overview" ? (
            <Overview initialRange={initialRange} guild={guild} user={user} />
          ) : isExtTab(tab) ? (
            <ExtPanel key={`${guild.id}:${tab}`} tab={tab} guildId={guild.id} />
          ) : tab === "levels" ? (
            <Leveling key={guild.id} guildId={guild.id} />
          ) : tab === "starboard" ? (
            <Board key={guild.id} guildId={guild.id} kind="starboard" />
          ) : tab === "assistant" && live.modules ? (
            <Assistant guild={guild} settings={live} onSaved={saved} />
          ) : tab === "developer" ? (
            <Developer guild={guild} />
          ) : tab === "assistant" ? null : (
            <SettingsPanel guild={guild} settings={live} tab={tab} onSaved={saved} />
          )}
        </main>
      </div>
    </div>
  )
}
