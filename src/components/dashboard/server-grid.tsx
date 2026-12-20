"use client"

import Link from "next/link"
import { ArrowUpRight, Loader2, Plus, RefreshCw, Search, Settings2 } from "lucide-react"
import { useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { useSite } from "@/components/site/settings"
import { GuildIcon, type Guild } from "./account"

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

function ServerAction({ guildId, invite, href, label }: { guildId: string; invite: boolean; href: string; label: string }) {
  const [loading, setLoading] = useState(false)
  const Icon = invite ? Plus : label === "Manage server" ? Settings2 : ArrowUpRight
  return (
    <div className="mt-6 flex justify-center">
      <motion.div
        layout
        initial={false}
        animate={{ width: loading ? 44 : "100%" }}
        transition={{ type: "spring", stiffness: 380, damping: 34 }}
      >
        <Link
          prefetch={false}
          href={href}
          aria-label={loading ? `Loading ${label.toLowerCase()} for ${guildId}` : undefined}
          aria-disabled={loading}
          onClick={e => {
            if (loading) { e.preventDefault(); return }
            if (!invite) setLoading(true)
          }}
          className={`flex h-10 w-full items-center justify-center overflow-hidden rounded-xl text-sm font-medium transition-colors ${invite ? "bg-white/5 hover:bg-white/10" : "bg-brand-500 hover:bg-brand-600"}`}
        >
          <AnimatePresence mode="wait" initial={false}>
            {loading ? (
              <motion.span key="loading" initial={{ opacity: 0, scale: .7 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .7 }} className="flex items-center">
                <Loader2 size={18} className="animate-spin" />
              </motion.span>
            ) : (
              <motion.span key="label" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2 whitespace-nowrap">
                <Icon size={16} />{label}
              </motion.span>
            )}
          </AnimatePresence>
        </Link>
      </motion.div>
    </div>
  )
}

export function ServerGrid({ guilds, installed }: { guilds: Guild[]; installed: string[] | null }) {
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState("All")
  const site = useSite()
  const active = new Set(installed)
  const search = query.trim().toLowerCase()
  const visible = guilds.filter(g =>
    (g.name.toLowerCase().includes(search) || g.id.includes(search)) &&
    (!installed || filter === "All" || active.has(g.id) === (filter === "Manage"))
  ).sort((a, b) => Number(active.has(b.id)) - Number(active.has(a.id)) || a.name.localeCompare(b.name))
  return <>
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <label className="flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/[.035] px-4 py-3 text-sm focus-within:border-brand-400 sm:max-w-sm">
        <Search size={17} className="text-white/50" />
        <input type="search" aria-label="Find a server" placeholder="Search by name or ID" className="w-full bg-transparent outline-none" value={query} onChange={e => setQuery(e.target.value)} />
      </label>
      <div className="flex items-center gap-1 text-sm">
        {installed && ["All", "Manage", "Add bot"].map(label =>
          <button key={label} aria-pressed={filter === label} className="rounded-lg px-3 py-2 text-white/60 hover:text-white aria-pressed:bg-brand-400/15 aria-pressed:text-brand-200" onClick={() => setFilter(label)}>{label}</button>)}
        <Link href="/dashboard" aria-label="Refresh servers" className="ml-1 rounded-lg p-2 text-white/60 hover:bg-white/5"><RefreshCw size={16} /></Link>
      </div>
    </div>
    {!installed && <p role="status" className="mb-5 text-sm text-amber-200">Couldn’t check bot membership. Open a server to retry.</p>}
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {visible.map(g => {
        const invite = installed && !active.has(g.id)
        return <article key={g.id} className="rounded-2xl border border-white/[.08] bg-gradient-to-br from-brand-800/40 to-[#100e17] p-5 transition hover:border-brand-400/50">
          <div className="flex items-center gap-3">
            <GuildIcon guild={g} />
            <div className="min-w-0">
              <h2 className="truncate font-display text-lg font-semibold" title={g.name}>{g.name}</h2>
              <p className="truncate font-mono text-xs text-white/45">{g.id}</p>
            </div>
          </div>
          <ServerAction guildId={g.id} invite={!!invite} href={invite ? inviteFor(g.id, site.links.invite) : `/dashboard/${g.id}`} label={invite ? "Add lowest" : installed ? "Manage server" : "Open server"} />
        </article>
      })}
    </div>
    {!visible.length && <p className="rounded-2xl border border-dashed border-white/10 p-10 text-center text-sm text-white/60">
      {guilds.length ? "No servers match your search or filter." : "You need Manage Server or Administrator permission to configure a server."}
    </p>}
  </>
}
