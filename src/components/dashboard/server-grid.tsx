"use client"

import Link from "next/link"
import { ArrowUpRight, Plus, RefreshCw, Search, Settings2 } from "lucide-react"
import { useState } from "react"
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
        <a href="/dashboard" aria-label="Refresh servers" className="ml-1 rounded-lg p-2 text-white/60 hover:bg-white/5"><RefreshCw size={16} /></a>
      </div>
    </div>
    {!installed && <p role="status" className="mb-5 text-sm text-amber-200">Couldn’t check bot membership. Open a server to retry.</p>}
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {visible.map(g => {
        const invite = installed && !active.has(g.id)
        const Icon = invite ? Plus : installed ? Settings2 : ArrowUpRight
        return <article key={g.id} className="rounded-2xl border border-white/[.08] bg-gradient-to-br from-brand-800/40 to-[#100e17] p-5 transition hover:border-brand-400/50">
          <div className="flex items-center gap-3">
            <GuildIcon guild={g} />
            <div className="min-w-0">
              <h2 className="truncate font-display text-lg font-semibold" title={g.name}>{g.name}</h2>
              <p className="truncate font-mono text-xs text-white/45">{g.id}</p>
            </div>
          </div>
          <Link prefetch={false} href={invite ? inviteFor(g.id, site.links.invite) : `/dashboard/${g.id}`}
            className={`mt-6 flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-medium transition ${invite ? "bg-white/5 hover:bg-white/10" : "bg-brand-500 hover:bg-brand-600"}`}>
            <Icon size={16} />{invite ? "Add lowest" : installed ? "Manage server" : "Open server"}
          </Link>
        </article>
      })}
    </div>
    {!visible.length && <p className="rounded-2xl border border-dashed border-white/10 p-10 text-center text-sm text-white/60">
      {guilds.length ? "No servers match your search or filter." : "You need Manage Server or Administrator permission to configure a server."}
    </p>}
  </>
}
