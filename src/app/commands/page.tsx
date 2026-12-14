"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Check, Copy, Hash, Search, Slash, X } from "lucide-react"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { cn } from "@/lib/utils"
import { BotCommand, Catalog, CommandCategory, fetchCatalog, prettyPermission } from "@/lib/api/commands"
import staticCatalog from "@/data/commands.json"

type Mode = "all" | "prefix" | "slash"
const PREFIX = ","

function CopyButton({ value }: { value: string }) {
  const [done, setDone] = useState(false)
  return (
    <button
      onClick={() => {
        navigator.clipboard?.writeText(value)
        setDone(true)
        setTimeout(() => setDone(false), 1200)
      }}
      className="rounded-md p-1.5 text-white/35 transition hover:bg-white/5 hover:text-white"
      aria-label="Copy"
    >
      {done ? <Check className="h-3.5 w-3.5 text-brand-300" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  )
}

function Badge({ children, tone = "default" }: { children: React.ReactNode; tone?: "default" | "brand" | "warn" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-mono text-[10.5px] leading-none",
        tone === "brand" && "bg-brand-500/15 text-brand-200 ring-1 ring-inset ring-brand-400/25",
        tone === "warn" && "bg-amber-400/10 text-amber-200 ring-1 ring-inset ring-amber-300/20",
        tone === "default" && "bg-white/[0.05] text-white/55 ring-1 ring-inset ring-white/10",
      )}
    >
      {children}
    </span>
  )
}

function CommandRow({ cmd, highlight }: { cmd: BotCommand; highlight: boolean }) {
  const syntax = `${cmd.type === "slash" ? "/" : PREFIX}${cmd.usage.replace(/^[,./!?$]/, "")}`
  const example = cmd.example ? `${cmd.type === "slash" ? "/" : PREFIX}${cmd.example.replace(/^[,./!?$]/, "")}` : null

  return (
    <motion.article
      id={cmd.name}
      layout="position"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18 }}
      className={cn(
        "scroll-mt-28 rounded-xl border bg-white/[0.02] p-5 transition-colors",
        highlight ? "border-brand-400/60 bg-brand-500/[0.06]" : "border-white/[0.06] hover:border-white/[0.12]",
      )}
    >
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="font-mono text-[15px] font-semibold text-white">{cmd.name}</h3>
        {cmd.prefix && <Badge tone="brand">{PREFIX} prefix</Badge>}
        {cmd.slash && (
          <Badge tone="brand">
            <Slash className="h-2.5 w-2.5" /> slash
          </Badge>
        )}
        {cmd.disabled && <Badge tone="warn">disabled</Badge>}
        <a href={`#${cmd.name}`} className="ml-auto text-white/20 transition hover:text-white/60" aria-label="Link">
          <Hash className="h-3.5 w-3.5" />
        </a>
      </div>

      <p className="mt-1.5 text-sm text-white/60">{cmd.description}</p>

      <dl className="mt-4 grid gap-3 text-xs sm:grid-cols-3">
        <div>
          <dt className="text-white/35">Aliases</dt>
          <dd className="mt-1 text-white/75">{cmd.aliases.length ? cmd.aliases.join(", ") : "n/a"}</dd>
        </div>
        <div>
          <dt className="text-white/35">Parameters</dt>
          <dd className="mt-1 text-white/75">{cmd.parameters.length ? cmd.parameters.join(", ") : "n/a"}</dd>
        </div>
        <div>
          <dt className="text-white/35">Permissions</dt>
          <dd className="mt-1 text-white/75">
            {cmd.permissions.length ? cmd.permissions.map(prettyPermission).join(", ") : "n/a"}
          </dd>
        </div>
      </dl>

      {cmd.subcommands.length > 0 && (
        <div className="mt-4 rounded-lg border border-white/[0.05] bg-black/20 p-3">
          <p className="text-[11px] uppercase tracking-[0.12em] text-white/35">Subcommands</p>
          <ul className="mt-2 space-y-1.5">
            {cmd.subcommands.map(s => (
              <li key={s.name} className="text-xs">
                <span className="font-mono text-brand-200">{s.name}</span>
                {s.description && <span className="text-white/45"> · {s.description}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-4 flex items-start justify-between gap-2 rounded-lg bg-black/40 px-3.5 py-3 font-mono text-[12.5px] ring-1 ring-inset ring-white/[0.05]">
        <div className="min-w-0 space-y-1">
          <p className="truncate">
            <span className="text-white/35">Syntax </span>
            <span className="text-white/90">{syntax}</span>
          </p>
          {example && (
            <p className="truncate">
              <span className="text-white/35">Example </span>
              <span className="text-brand-200">{example}</span>
            </p>
          )}
        </div>
        <CopyButton value={example || syntax} />
      </div>
    </motion.article>
  )
}

export default function CommandsPage() {
  const [catalog, setCatalog] = useState<Catalog>(staticCatalog as Catalog)
  const [live, setLive] = useState(false)
  const [active, setActive] = useState<string>((staticCatalog as Catalog).categories[0]?.id ?? "")
  const [query, setQuery] = useState("")
  const [mode, setMode] = useState<Mode>("all")
  const [hash, setHash] = useState("")
  const searchRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    fetchCatalog().then(({ catalog, live }) => {
      setCatalog(catalog)
      setLive(live)
    })

    const params = new URLSearchParams(window.location.search)
    const cat = params.get("category")
    if (cat) setActive(cat)

    const onHash = () => setHash(decodeURIComponent(window.location.hash.slice(1)))
    onHash()
    window.addEventListener("hashchange", onHash)

    const onKey = (e: KeyboardEvent) => {
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && document.activeElement?.tagName !== "INPUT")) {
        e.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => {
      window.removeEventListener("hashchange", onHash)
      window.removeEventListener("keydown", onKey)
    }
  }, [])

  // Si llega #comando, abrir su categoría.
  useEffect(() => {
    if (!hash) return
    const owner = catalog.categories.find(c => c.commands.some(cmd => cmd.name === hash))
    if (owner) {
      setActive(owner.id)
      setTimeout(() => document.getElementById(hash)?.scrollIntoView({ behavior: "smooth", block: "start" }), 60)
    }
  }, [hash, catalog])

  const byMode = (cmd: BotCommand) => mode === "all" || (mode === "prefix" ? cmd.prefix : cmd.slash)

  const results: CommandCategory[] = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) {
      const cat = catalog.categories.find(c => c.id === active) ?? catalog.categories[0]
      return cat ? [{ ...cat, commands: cat.commands.filter(byMode) }] : []
    }
    return catalog.categories
      .map(c => ({
        ...c,
        commands: c.commands.filter(
          cmd =>
            byMode(cmd) &&
            (cmd.name.includes(q) ||
              cmd.aliases.some(a => a.includes(q)) ||
              cmd.description.toLowerCase().includes(q) ||
              cmd.subcommands.some(s => s.name.includes(q))),
        ),
      }))
      .filter(c => c.commands.length)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [catalog, active, query, mode])

  const found = results.reduce((n, c) => n + c.commands.length, 0)

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] grid-bg" />
      <div className="pointer-events-none absolute left-1/2 top-[-160px] h-[360px] w-[720px] -translate-x-1/2 glow-orb opacity-60" />

      <SiteHeader />

      <main className="relative z-10 mx-auto max-w-6xl px-5 pb-24 pt-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-brand-300">Commands</p>
            <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight md:text-5xl">
              Every command, <span className="text-gradient">one place.</span>
            </h1>
            <p className="mt-3 max-w-lg text-sm text-white/50">
              {catalog.total} commands across {catalog.categories.length} modules. Default prefix is{" "}
              <code className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-brand-200">{PREFIX}</code> and most
              commands also work as slash commands.
              <span className="ml-2 inline-flex items-center gap-1.5 text-white/35">
                <span className={cn("h-1.5 w-1.5 rounded-full", live ? "bg-emerald-400" : "bg-white/30")} />
                {live ? "live" : "cached"}
              </span>
            </p>
          </div>

          <div className="flex w-full flex-col gap-3 md:w-auto md:items-end">
            <label className="group relative block w-full md:w-80">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30 group-focus-within:text-brand-300" />
              <input
                ref={searchRef}
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search commands…"
                className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03] py-2.5 pl-9 pr-16 text-sm outline-none transition placeholder:text-white/30 focus:border-brand-400/50 focus:bg-white/[0.05]"
              />
              {query ? (
                <button onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white">
                  <X className="h-4 w-4" />
                </button>
              ) : (
                <kbd className="absolute right-3 top-1/2 -translate-y-1/2 rounded border border-white/10 px-1.5 font-mono text-[10px] text-white/35">
                  ctrl K
                </kbd>
              )}
            </label>
            <div className="flex gap-1 rounded-lg bg-white/[0.03] p-1 ring-1 ring-inset ring-white/[0.06]">
              {(["all", "prefix", "slash"] as Mode[]).map(m => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={cn(
                    "rounded-md px-3 py-1 text-xs capitalize transition",
                    mode === m ? "bg-brand-500 text-white" : "text-white/50 hover:text-white",
                  )}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-8 md:grid-cols-[210px_minmax(0,1fr)]">
          {/* Módulos */}
          <aside className="min-w-0 md:sticky md:top-24 md:self-start">
            <p className="mb-3 hidden text-[11px] uppercase tracking-[0.14em] text-white/30 md:block">Modules</p>
            <nav className="-mx-5 flex gap-1.5 overflow-x-auto px-5 pb-2 scrollbar-hide md:mx-0 md:flex-col md:gap-0.5 md:overflow-visible md:px-0">
              {catalog.categories.map(c => {
                const selected = !query && c.id === active
                return (
                  <button
                    key={c.id}
                    onClick={() => {
                      setQuery("")
                      setActive(c.id)
                      history.replaceState(null, "", `?category=${c.id}`)
                    }}
                    className={cn(
                      "group flex shrink-0 items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm transition",
                      selected
                        ? "bg-brand-500/15 text-white ring-1 ring-inset ring-brand-400/30"
                        : "text-white/55 hover:bg-white/[0.04] hover:text-white",
                    )}
                  >
                    <span>{c.label}</span>
                    <span className={cn("font-mono text-[11px]", selected ? "text-brand-200" : "text-white/25")}>
                      {c.commands.length}
                    </span>
                  </button>
                )
              })}
            </nav>
          </aside>

          {/* Lista */}
          <section className="min-w-0">
            {query && (
              <p className="mb-4 text-sm text-white/40">
                {found} result{found === 1 ? "" : "s"} for <span className="text-white">“{query}”</span>
              </p>
            )}

            <AnimatePresence mode="popLayout">
              {results.map(cat => (
                <div key={cat.id} className="mb-10">
                  <div className="mb-4 flex items-baseline gap-3">
                    <h2 className="font-display text-xl font-semibold">{cat.label}</h2>
                    <span className="text-xs text-white/30">{cat.commands.length} commands</span>
                  </div>
                  <div className="flex flex-col gap-3">
                    {cat.commands.map(cmd => (
                      <CommandRow key={cmd.name} cmd={cmd} highlight={hash === cmd.name} />
                    ))}
                  </div>
                </div>
              ))}
            </AnimatePresence>

            {!found && (
              <div className="rounded-xl border border-dashed border-white/10 py-16 text-center text-sm text-white/40">
                No commands match that search.
              </div>
            )}
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}
