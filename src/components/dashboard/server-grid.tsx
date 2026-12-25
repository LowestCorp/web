"use client"

import { useMessages, useT } from "@/components/site/locale"
import { dashMessages } from "@/lib/i18n/areas/dashboard-core"
import Link from "next/link"
import Image from "next/image"
import { ArrowRight, Loader2, Search } from "lucide-react"
import { useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { useSite } from "@/components/site/settings"
import { cn } from "@/lib/utils"
import type { Guild } from "./account"

function inviteFor(id: string, invite: string) {
  try {
    const url = new URL(invite)
    if (url.origin !== "https://discord.com") return "/invite"
    url.searchParams.set("guild_id", id)
    url.searchParams.set("disable_guild_select", "true")
    return url.toString()
  } catch {
    return "/invite"
  }
}

function DiscordMark({ size = 16 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
      <path d="M20.32 4.37a19.8 19.8 0 0 0-4.89-1.52.07.07 0 0 0-.08.04c-.21.38-.44.87-.61 1.25a18.27 18.27 0 0 0-5.49 0 12.6 12.6 0 0 0-.62-1.25.08.08 0 0 0-.08-.04 19.74 19.74 0 0 0-4.88 1.52.07.07 0 0 0-.03.03C.53 9.05-.32 13.58.1 18.06a.08.08 0 0 0 .03.06 19.9 19.9 0 0 0 5.99 3.03.08.08 0 0 0 .08-.03c.46-.63.87-1.29 1.23-1.99a.08.08 0 0 0-.04-.1 13.1 13.1 0 0 1-1.87-.89.08.08 0 0 1-.01-.13l.37-.29a.07.07 0 0 1 .08-.01c3.93 1.79 8.18 1.79 12.06 0a.07.07 0 0 1 .08.01l.37.29a.08.08 0 0 1-.01.13c-.6.35-1.22.65-1.87.89a.08.08 0 0 0-.04.11c.36.7.78 1.36 1.23 1.99a.08.08 0 0 0 .08.03 19.84 19.84 0 0 0 6-3.03.08.08 0 0 0 .03-.06c.5-5.18-.84-9.67-3.55-13.66a.06.06 0 0 0-.03-.03zM8.02 15.33c-1.18 0-2.16-1.08-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.96 2.42-2.16 2.42zm7.97 0c-1.18 0-2.15-1.08-2.15-2.42 0-1.33.95-2.42 2.15-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.95 2.42-2.16 2.42z" />
    </svg>
  )
}

function Avatar({ guild }: { guild: Guild }) {
  return guild.icon
    ? <Image src={`https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.${guild.icon.startsWith("a_") ? "gif" : "png"}?size=128`} width={66} height={66} unoptimized className="h-[66px] w-[66px] rounded-full" alt="" />
    : <span className="grid h-[66px] w-[66px] place-items-center rounded-full bg-white/[.06] text-lg font-medium text-white/75">
        {Array.from(guild.name.replace(/[^\p{L}\p{N}\s]/gu, "").trim() || guild.name).slice(0, 2).join("")}
      </span>
}

function Action({ href, invite, installed }: { href: string; invite: boolean; installed: boolean }) {
  const [loading, setLoading] = useState(false)
  const t = useT()
  return (
    <motion.div layout initial={false} animate={{ width: loading ? 44 : "100%" }} transition={{ type: "spring", stiffness: 380, damping: 34 }} className="mx-auto">
      <Link
        prefetch={false}
        href={href}
        aria-disabled={loading}
        aria-label={loading ? t("servers.opening") : undefined}
        onClick={e => { if (loading) { e.preventDefault(); return } if (!invite) setLoading(true) }}
        className={cn(
          "flex h-10 w-full items-center justify-center overflow-hidden rounded-full border text-[13.5px] font-medium transition-colors",
          invite
            ? "border-brand-400/25 bg-brand-500/10 text-brand-200 hover:bg-brand-500/20"
            : "border-white/15 text-white hover:bg-white/[.06]",
        )}
      >
        <AnimatePresence mode="wait" initial={false}>
          {loading ? (
            <motion.span key="l" initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}><Loader2 size={17} className="animate-spin" /></motion.span>
          ) : (
            <motion.span key="t" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2 whitespace-nowrap">
              {invite ? <><DiscordMark size={16} />{t("servers.add")}</> : <>{t(installed ? "servers.openDashboard" : "servers.openServer")}<ArrowRight size={15} /></>}
            </motion.span>
          )}
        </AnimatePresence>
      </Link>
    </motion.div>
  )
}

type Filter = "all" | "with" | "add"

export function ServerGrid({ guilds, installed, pending = false }: { guilds: Guild[]; installed: string[] | null; pending?: boolean }) {
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<Filter>("all")
  const site = useSite()
  const t = useT()
  const d = useMessages(dashMessages)
  const active = new Set(installed)
  const search = query.trim().toLowerCase()

  const withBot = installed ? guilds.filter(g => active.has(g.id)).length : 0
  const tabs: { id: Filter; label: string; count: number }[] = [
    { id: "all", label: t("servers.all"), count: guilds.length },
    ...(installed ? [
      { id: "with" as const, label: t("servers.with"), count: withBot },
      { id: "add" as const, label: t("servers.add"), count: guilds.length - withBot },
    ] : []),
  ]

  const visible = guilds
    .filter(g => (g.name.toLowerCase().includes(search) || g.id.includes(search))
      && (!installed || filter === "all" || active.has(g.id) === (filter === "with")))
    .sort((a, b) => Number(active.has(b.id)) - Number(active.has(a.id)) || a.name.localeCompare(b.name))

  return <>
    <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
      <div role="tablist" aria-label={t("servers.filter")} className="flex items-center rounded-full border border-white/[.08] p-1 text-[13px]">
        {tabs.map(tab => (
          <button key={tab.id} role="tab" aria-selected={filter === tab.id} onClick={() => setFilter(tab.id)}
            className={cn("relative rounded-full px-4 py-1.5 transition-colors", filter === tab.id ? "text-white" : "text-white/55 hover:text-white")}>
            {filter === tab.id && <motion.span layoutId="srv-filter" className="absolute inset-0 rounded-full bg-white/[.09]" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
            <span className="relative">{tab.label} <span className="ml-1 text-white/40">{tab.count}</span></span>
          </button>
        ))}
      </div>
      <label className="flex w-full items-center gap-3 rounded-full border border-white/[.08] bg-white/[.02] px-4 py-2.5 text-sm focus-within:border-brand-400 sm:w-72">
        <Search size={16} className="text-white/45" />
        <input type="search" aria-label={t("servers.find")} placeholder={t("servers.find")} className="w-full bg-transparent outline-none placeholder:text-white/35" value={query} onChange={e => setQuery(e.target.value)} />
      </label>
    </div>

    {!installed && !pending && <p role="status" className="mb-5 text-sm text-amber-200">{t("servers.checkFailed")}</p>}

    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {visible.map((g, i) => {
        const has = !!installed && active.has(g.id)
        const invite = !!installed && !has
        return (
          <motion.article
            key={g.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Math.min(i, 10) * 0.03, duration: 0.3 }}
            className={cn(
              "flex flex-col items-center rounded-2xl border px-5 pb-5 pt-7 text-center transition-colors",
              has ? "border-brand-400/25 bg-gradient-to-b from-brand-500/[.14] to-[#0f0e13] hover:border-brand-400/45" : "border-white/[.07] bg-[#0f0e13] hover:border-white/15",
            )}
          >
            <Avatar guild={g} />
            <h2 className="mt-4 w-full truncate text-[15px] font-semibold" title={g.name}>{g.name}</h2>
            <p className="mt-0.5 text-xs text-white/45">{d(`servers.role.${g.role ?? "Manager"}`)}</p>
            <div className="mt-5 w-full">
              <Action href={invite ? inviteFor(g.id, site.links.invite) : `/dashboard/${g.id}`} invite={invite} installed={!!installed} />
            </div>
          </motion.article>
        )
      })}
    </div>

    {!visible.length && <p className="mt-6 rounded-2xl border border-dashed border-white/10 p-10 text-center text-sm text-white/60">
      {t(guilds.length ? "servers.noMatch" : "servers.needPermission")}
    </p>}
  </>
}
