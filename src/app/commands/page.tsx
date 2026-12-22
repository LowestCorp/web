"use client"

import { Fragment, useEffect, useMemo, useRef, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import {
  AtSign,
  BarChart3,
  Check,
  ChevronDown,
  ChevronRight,
  Command,
  Coins,
  Gamepad2,
  Image as ImageIcon,
  Mic,
  Rss,
  StickyNote,
  Ticket,
  Copy,
  Gift,
  Hammer,
  Info,
  Link2,
  Music2,
  Search,
  Settings2,
  Shield,
  ShieldCheck,
  Smile,
  Sparkles,
  Users,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { BotCommand, Catalog, fetchCatalog, prettyPermission } from "@/lib/api/commands"
import staticCatalog from "@/data/commands.json"
import { useSite } from "@/components/site/settings"
import { PREFIX_NOTICE_ENABLED, PrefixWarning } from "@/components/site/prefix-notice"

type Mode = "slash" | "prefix"
const PREFIX = ","

/* ── Módulos: icono, descripción y grupo del menú (como bleed) ── */
const META: Record<string, { icon: LucideIcon; text: string; group: string }> = {
  config: { icon: Settings2, text: "Useful and essential commands for server management.", group: "Server Management" },
  roles: { icon: Users, text: "Autoroles, reaction roles and booster roles.", group: "Server Management" },
  community: { icon: Sparkles, text: "Tools to keep your community active.", group: "Server Management" },
  levels: { icon: BarChart3, text: "Leveling system to reward your members.", group: "Server Management" },
  giveaways: { icon: Gift, text: "Host giveaways fast and easily for your members.", group: "Server Management" },
  moderation: { icon: Hammer, text: "Easily moderate and manage your server.", group: "Moderation & Security" },
  security: { icon: ShieldCheck, text: "Antinuke, antiraid and more to keep your server safe.", group: "Moderation & Security" },
  music: { icon: Music2, text: "Play music from many platforms with filters and a queue.", group: "Music" },
  lastfm: { icon: Music2, text: "Everything from Last.fm, right in your server.", group: "Music" },
  socials: { icon: AtSign, text: "Look up and follow your favorite platforms.", group: "Integrations" },
  voice: { icon: Mic, text: "Manage your own temporary voice channel.", group: "Server Management" },
  tickets: { icon: Ticket, text: "Support ticket topics and priorities.", group: "Server Management" },
  emoji: { icon: Smile, text: "Add, copy and manage server emojis.", group: "Server Management" },
  sticker: { icon: StickyNote, text: "Add, list and copy server stickers.", group: "Server Management" },
  feeds: { icon: Rss, text: "Announce new posts from public accounts.", group: "Integrations" },
  lookup: { icon: Search, text: "Search packages, anime, weather, scripture, crypto and more.", group: "Fun & Utility" },
  media: { icon: ImageIcon, text: "Image effects and filters.", group: "Fun & Utility" },
  games: { icon: Gamepad2, text: "Play games with the server.", group: "Fun & Utility" },
  economy: { icon: Coins, text: "Coins, shop, casino and pets.", group: "Fun & Utility" },
  misc: { icon: Command, text: "Small everyday commands.", group: "Fun & Utility" },
  utility: { icon: Wrench, text: "Handy tools for everyday use.", group: "Fun & Utility" },
  information: { icon: Info, text: "Information about the bot, servers and users.", group: "Fun & Utility" },
  fun: { icon: Smile, text: "Games and fun commands to play with friends.", group: "Fun & Utility" },
}
const GROUPS = ["Server Management", "Moderation & Security", "Music", "Integrations", "Fun & Utility"]
const meta = (id: string) => META[id] ?? { icon: Command, text: "", group: "Fun & Utility" }

/* ── Utilidades ── */
function Highlight({ text, q }: { text: string; q: string }) {
  if (!q) return <>{text}</>
  const i = text.toLowerCase().indexOf(q)
  if (i < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, i)}
      <span className="rounded-[3px] bg-brand-400/25 text-white">{text.slice(i, i + q.length)}</span>
      {text.slice(i + q.length)}
    </>
  )
}

function CopyButton({ value, icon: Icon = Copy, label }: { value: string; icon?: LucideIcon; label: string }) {
  const [done, setDone] = useState(false)
  return (
    <button
      onClick={e => {
        e.stopPropagation()
        navigator.clipboard?.writeText(value)
        setDone(true)
        setTimeout(() => setDone(false), 1200)
      }}
      className="grid h-8 w-8 place-items-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-white/45 transition hover:bg-white/[0.07] hover:text-white"
      aria-label={label}
      title={label}
    >
      {done ? <Check className="h-3.5 w-3.5 text-brand-200" /> : <Icon className="h-3.5 w-3.5" />}
    </button>
  )
}

/** Sintaxis con los parámetros en cajitas: ,ban [member] [reason] */
function Syntax({ usage, sign }: { usage: string; sign: string }) {
  const clean = usage.replace(/^[,./!?$]/, "")
  const parts = clean.split(/(<[^>]+>|\[[^\]]+\])/g).filter(p => p.trim())
  return (
    <span className="flex flex-wrap items-center gap-1.5">
      {parts.map((p, i) =>
        /^[<[]/.test(p) ? (
          <span
            key={i}
            className={cn(
              "rounded-md px-1.5 py-0.5 text-[12px] ring-1 ring-inset",
              p.startsWith("<") ? "bg-white/[0.07] text-white/85 ring-white/10" : "bg-white/[0.03] text-white/50 ring-white/[0.06]",
            )}
            title={p.startsWith("<") ? "required" : "optional"}
          >
            {p.slice(1, -1)}
          </span>
        ) : (
          <span key={i} className="font-semibold text-white">
            {i === 0 ? sign : ""}
            {p.trim()}
          </span>
        ),
      )}
    </span>
  )
}

function Detail({ cmd, usage, sign, description }: { cmd: BotCommand; usage: string; sign: string; description: string }) {
  const name = usage.split(/\s+[<[]/)[0]
  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="overflow-hidden"
    >
      <div className="space-y-3 px-5 pb-5 pt-1">
        <p className="text-[13.5px] text-white/60">{description}</p>
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1 rounded-lg border border-white/[0.07] bg-black/30 px-3.5 py-2.5 font-mono text-[13px]">
            <Syntax usage={usage} sign={sign} />
          </div>
          <CopyButton value={`${sign}${usage.replace(/^[,./!?$]/, "")}`} label="Copy syntax" />
          <CopyButton value={`${typeof window !== "undefined" ? window.location.origin : ""}/commands?q=${encodeURIComponent(name)}`} icon={Link2} label="Copy link" />
        </div>
        <dl className="grid gap-x-6 gap-y-2 text-[12.5px] sm:grid-cols-[110px_1fr]">
          {cmd.permissions.length > 0 && (
            <>
              <dt className="text-white/35">Permission</dt>
              <dd className="flex flex-wrap gap-1.5">
                {cmd.permissions.map(p => (
                  <span key={p} className="rounded-md bg-amber-400/10 px-2 py-0.5 text-[11.5px] text-amber-200 ring-1 ring-inset ring-amber-300/25">
                    {prettyPermission(p)}
                  </span>
                ))}
              </dd>
            </>
          )}
          {cmd.aliases.length > 0 && (
            <>
              <dt className="text-white/35">Aliases</dt>
              <dd className="font-mono text-white/70">{cmd.aliases.join(", ")}</dd>
            </>
          )}
          {cmd.example && (
            <>
              <dt className="text-white/35">Example</dt>
              <dd className="font-mono text-brand-200">
                {sign}
                {cmd.example.replace(/^[,./!?$]/, "")}
              </dd>
            </>
          )}
        </dl>
      </div>
    </motion.div>
  )
}

function CommandRow({ cmd, sign, q, open, onToggle }: { cmd: BotCommand; sign: string; q: string; open: boolean; onToggle: () => void }) {
  const [sub, setSub] = useState<string | null>(null)
  const path = (sign === "/" ? cmd.slashPath : cmd.prefixPath)?.replace(/^\//, "") || cmd.name
  const usage = path === cmd.name ? cmd.usage : path + (cmd.usage.match(/\s+[<[].*$/)?.[0] ?? "")
  const subs = cmd.subcommands.map(s => ({ ...s, name: path === cmd.name ? s.name : `${path} ${s.name.split(" ").slice(1).join(" ")}` }))
  const shownSubs = q ? subs.filter(s => s.name.includes(q) || s.description.toLowerCase().includes(q)) : subs
  const expanded = open || (!!q && shownSubs.length > 0 && !cmd.name.includes(q))

  return (
    <div
      id={cmd.name}
      className={cn(
        "scroll-mt-28 overflow-hidden rounded-xl border transition-colors",
        expanded ? "border-white/[0.09] bg-white/[0.035]" : "border-white/[0.06] bg-white/[0.025] hover:bg-white/[0.04]",
      )}
    >
      <button onClick={onToggle} className="flex w-full items-center gap-4 px-5 py-3.5 text-left">
        <span className="w-[38%] shrink-0 truncate font-mono text-[14px] font-semibold text-white md:w-[30%]">
          {sign}
          <Highlight text={path} q={q} />
        </span>
        <span className="hidden min-w-0 flex-1 truncate text-[13.5px] text-white/65 sm:block">
          <Highlight text={cmd.description} q={q} />
        </span>
        <span className="ml-auto flex shrink-0 items-center gap-3">
          {subs.length > 0 && (
            <span className="text-[12px] text-white/35">
              {subs.length} subcommand{subs.length === 1 ? "" : "s"}
            </span>
          )}
          {expanded ? <ChevronDown className="h-4 w-4 text-white/40" /> : <ChevronRight className="h-4 w-4 text-white/40" />}
        </span>
      </button>

      <AnimatePresence initial={false}>
        {expanded &&
          (subs.length === 0 ? (
            <Detail key="d" cmd={cmd} usage={usage} sign={sign} description={cmd.description} />
          ) : (
            <motion.div
              key="s"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden border-t border-white/[0.05]"
            >
              {shownSubs.map(s => {
                const last = s.name.split(" ").pop() ?? s.name
                const head = s.name.slice(0, s.name.length - last.length)
                const on = sub === s.name
                return (
                  <div key={s.name} className={cn("border-b border-white/[0.04] last:border-0", on && "bg-white/[0.03]")}>
                    <button onClick={() => setSub(on ? null : s.name)} className="flex w-full items-center gap-4 px-5 py-2.5 text-left">
                      <span className="w-[38%] shrink-0 truncate font-mono text-[13px] text-white/45 md:w-[30%]">
                        {sign}
                        {head}
                        <span className="font-semibold text-white">
                          <Highlight text={last} q={q} />
                        </span>
                      </span>
                      <span className="hidden min-w-0 flex-1 truncate text-[13px] text-white/60 sm:block">
                        <Highlight text={s.description} q={q} />
                      </span>
                      <ChevronRight className={cn("ml-auto h-4 w-4 shrink-0 text-white/30 transition-transform", on && "rotate-90")} />
                    </button>
                    <AnimatePresence initial={false}>
                      {on && <Detail cmd={{ ...cmd, aliases: [], example: null }} usage={s.name} sign={sign} description={s.description} />}
                    </AnimatePresence>
                  </div>
                )
              })}
            </motion.div>
          ))}
      </AnimatePresence>
    </div>
  )
}

/* ── Filtro de permisos ── */
const NONE = "__none__"
function PermissionsFilter({ all, value, onChange }: { all: string[]; value: string[]; onChange: (v: string[]) => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    document.addEventListener("mousedown", close)
    document.addEventListener("keydown", esc)
    return () => {
      document.removeEventListener("mousedown", close)
      document.removeEventListener("keydown", esc)
    }
  }, [])
  const toggle = (p: string) => onChange(value.includes(p) ? value.filter(x => x !== p) : [...value, p])
  const Box = ({ on }: { on: boolean }) => (
    <span className={cn("grid h-4 w-4 place-items-center rounded-[5px] border", on ? "border-brand-300 bg-brand-500" : "border-white/20")}>
      {on && <Check className="h-3 w-3 text-white" />}
    </span>
  )
  return (
    <div ref={ref} className="static md:relative">
      <button
        onClick={() => setOpen(v => !v)}
        className={cn(
          "flex h-full items-center gap-1.5 whitespace-nowrap border-l border-white/[0.07] px-3.5 text-[13px] transition",
          value.length ? "text-brand-200" : "text-white/60 hover:text-white",
        )}
      >
        <Shield className="h-3.5 w-3.5" />
        Permissions{value.length ? ` (${value.length})` : ""}
        <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="absolute right-0 top-[calc(100%+8px)] z-40 w-[min(520px,calc(100vw-40px))] rounded-2xl border border-white/[0.09] bg-[#121018]/95 p-2 shadow-2xl backdrop-blur-xl"
          >
            <button onClick={() => toggle(NONE)} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[13px] hover:bg-white/[0.04]">
              <Box on={value.includes(NONE)} />
              <span className="text-white/85">No Permissions</span>
              <span className="ml-auto text-[11.5px] text-white/35">Commands anyone can use</span>
            </button>
            <div className="mx-3 my-1.5 h-px bg-white/[0.06]" />
            <p className="px-3 pb-1 pt-1 text-[11px] text-white/35">Discord Permissions</p>
            <div className="grid grid-cols-2">
              {all.map(p => (
                <button key={p} onClick={() => toggle(p)} className="flex items-center gap-3 rounded-lg px-3 py-2 text-left text-[13px] text-white/75 hover:bg-white/[0.04]">
                  <Box on={value.includes(p)} />
                  {prettyPermission(p)}
                </button>
              ))}
            </div>
            <div className="mt-1.5 flex items-center justify-between border-t border-white/[0.06] px-3 pt-2 text-[11.5px] text-white/35">
              <button onClick={() => onChange([])} className="hover:text-white">
                Clear All
              </button>
              <span>
                <kbd className="rounded border border-white/10 px-1">Esc</kbd> Close
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ── Página ── */
export default function CommandsPage() {
  const site = useSite()
  const [catalog, setCatalog] = useState<Catalog>(staticCatalog as Catalog)
  const [mode, setMode] = useState<Mode>("slash")
  const [active, setActive] = useState<string>("")
  const [query, setQuery] = useState("")
  const [perms, setPerms] = useState<string[]>([])
  const [open, setOpen] = useState<string | null>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const sign = mode === "slash" ? "/" : PREFIX
  const q = query.trim().toLowerCase()

  useEffect(() => {
    fetchCatalog().then(({ catalog }) => setCatalog(catalog))
    const params = new URLSearchParams(window.location.search)
    if (params.get("type") === "prefix") setMode("prefix")
    if (params.get("q")) setQuery(params.get("q")!)
    if (params.get("category")) setActive(params.get("category")!)
    const hash = decodeURIComponent(window.location.hash.slice(1))
    if (hash) setQuery(hash)
    const onKey = (e: KeyboardEvent) => {
      const typing = ["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName ?? "")
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  // URL al día (sin recargar)
  useEffect(() => {
    const p = new URLSearchParams()
    if (mode === "prefix") p.set("type", "prefix")
    if (query) p.set("q", query)
    else if (active) p.set("category", active)
    const s = p.toString()
    history.replaceState(null, "", s ? `?${s}` : location.pathname)
  }, [mode, query, active])

  const allPerms = useMemo(
    () => [...new Set(catalog.categories.flatMap(c => c.commands.flatMap(cmd => cmd.permissions)))].sort(),
    [catalog],
  )

  // Comandos por módulo según el modo, permisos y búsqueda.
  const filtered = useMemo(() => {
    const ok = (cmd: BotCommand) => {
      if (cmd.disabled) return false
      if (mode === "slash" ? !cmd.slash : !cmd.prefix) return false
      if (perms.length) {
        const none = perms.includes(NONE) && cmd.permissions.length === 0
        if (!none && !cmd.permissions.some(p => perms.includes(p))) return false
      }
      if (!q) return true
      return (
        cmd.name.includes(q) ||
        (mode === "slash" && !!cmd.slashPath?.includes(q)) ||
        cmd.aliases.some(a => a.includes(q)) ||
        cmd.description.toLowerCase().includes(q) ||
        cmd.subcommands.some(s => s.name.includes(q) || s.description.toLowerCase().includes(q))
      )
    }
    return catalog.categories.map(c => ({ ...c, commands: c.commands.filter(ok) }))
  }, [catalog, mode, perms, q])

  const total = useMemo(
    () => catalog.categories.reduce((n, c) => n + c.commands.filter(cmd => !cmd.disabled && (mode === "slash" ? cmd.slash : cmd.prefix)).length, 0),
    [catalog, mode],
  )
  const found = filtered.reduce((n, c) => n + c.commands.length, 0)
  const searching = !!q || perms.length > 0

  const ordered = useMemo(
    () => GROUPS.map(g => ({ group: g, cats: filtered.filter(c => meta(c.id).group === g) })).filter(g => g.cats.length),
    [filtered],
  )
  const firstWith = ordered.flatMap(g => g.cats).find(c => c.commands.length)?.id ?? ""
  const current = filtered.find(c => c.id === active && c.commands.length) ? active : firstWith
  const shown = searching ? filtered.filter(c => c.commands.length) : filtered.filter(c => c.id === current)

  return (
    <div className="relative min-h-screen">
      <div className="relative z-10 mx-auto max-w-[980px] px-5 pb-24 pt-12">
        {/* Cabecera */}
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="grid h-[54px] w-[54px] place-items-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-brand-200">
              <Command className="h-6 w-6" />
            </div>
            <h1 className="mt-7 font-display text-[38px] font-semibold tracking-tight">Commands</h1>
            <p className="mt-1 text-[15px] text-white/55">View and search all of {site.name}&apos;s commands.</p>
          </div>

          <div className="relative flex h-[46px] w-full items-stretch rounded-xl border border-white/[0.08] bg-white/[0.025] transition focus-within:border-brand-400/40 md:w-[510px]">
            <label className="flex min-w-0 flex-1 items-center gap-2.5 pl-3.5 pr-2">
              <Search className="h-4 w-4 shrink-0 text-white/35" />
              <input
                ref={searchRef}
                value={query}
                onChange={e => {
                  setQuery(e.target.value)
                  setOpen(null)
                }}
                placeholder={`Search ${total} ${mode} commands`}
                className="min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-white/30"
              />
              {query ? (
                <>
                  <span className="shrink-0 text-[12px] text-white/35">
                    {found} result{found === 1 ? "" : "s"}
                  </span>
                  <button onClick={() => setQuery("")} className="text-white/40 hover:text-white" aria-label="Clear">
                    <X className="h-4 w-4" />
                  </button>
                </>
              ) : (
                <kbd className="rounded-md border border-white/10 bg-white/[0.04] px-1.5 font-mono text-[11px] text-white/40">/</kbd>
              )}
            </label>
            <PermissionsFilter all={allPerms} value={perms} onChange={setPerms} />
          </div>
        </div>

        <div className="mt-8 h-px bg-white/[0.07]" />

        <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-8 md:grid-cols-[220px_minmax(0,1fr)] md:gap-10">
          {/* Menú */}
          <aside className="min-w-0 md:sticky md:top-24 md:max-h-[calc(100vh-7rem)] md:self-start md:overflow-y-auto md:pb-6 scrollbar-hide">
            <div className="relative grid grid-cols-2 rounded-xl border border-white/[0.07] bg-white/[0.02] p-1">
              {(["slash", "prefix"] as Mode[]).map(m => (
                <button
                  key={m}
                  onClick={() => {
                    setMode(m)
                    setOpen(null)
                  }}
                  className={cn("relative rounded-lg py-2 text-[13px] capitalize transition-colors", mode === m ? "text-white" : "text-white/45 hover:text-white/80")}
                >
                  {mode === m && (
                    <motion.span layoutId="mode-pill" className="absolute inset-0 rounded-lg bg-white/[0.08] ring-1 ring-inset ring-white/10" transition={{ type: "spring", stiffness: 400, damping: 34 }} />
                  )}
                  <span className="relative">{m}</span>
                </button>
              ))}
            </div>

            <nav className="-mx-5 mt-5 flex gap-1.5 overflow-x-auto px-5 pb-2 scrollbar-hide md:mx-0 md:block md:overflow-visible md:px-0">
              {ordered.map(({ group, cats }) => (
                <Fragment key={group}>
                  <p className="mb-1.5 mt-4 hidden px-1.5 text-[12px] text-white/35 first:mt-0 md:block">{group}</p>
                  {cats.map(c => {
                    const M = meta(c.id)
                    const selected = !searching && c.id === current
                    const empty = c.commands.length === 0
                    return (
                      <button
                        key={c.id}
                        disabled={empty}
                        onClick={() => {
                          setActive(c.id)
                          setOpen(null)
                          if (searching) {
                            setTimeout(() => document.getElementById(`cat-${c.id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }), 10)
                          }
                        }}
                        className={cn(
                          "relative flex w-full shrink-0 items-center gap-3 rounded-xl px-1.5 py-1.5 text-left text-[14px] transition md:mb-0.5",
                          selected ? "text-white" : "text-white/60 hover:bg-white/[0.03] hover:text-white",
                          empty && "pointer-events-none opacity-35",
                        )}
                      >
                        {selected && (
                          <motion.span layoutId="cat-pill" className="absolute inset-0 rounded-xl bg-white/[0.07] ring-1 ring-inset ring-white/[0.08]" transition={{ type: "spring", stiffness: 400, damping: 34 }} />
                        )}
                        <span className={cn("relative grid h-7 w-7 shrink-0 place-items-center rounded-lg", selected ? "bg-brand-500/25 text-brand-100" : "bg-white/[0.05] text-white/50")}>
                          <M.icon className="h-3.5 w-3.5" />
                        </span>
                        <span className="relative whitespace-nowrap">{c.label}</span>
                        <span className="relative ml-auto hidden pl-2 font-mono text-[12px] text-white/35 md:inline">{c.commands.length}</span>
                      </button>
                    )
                  })}
                </Fragment>
              ))}
            </nav>
          </aside>

          {/* Lista */}
          <section className="min-w-0">
            {mode === "prefix" && PREFIX_NOTICE_ENABLED && (
              <PrefixWarning
                onSwitch={() => {
                  setMode("slash")
                  setOpen(null)
                }}
              />
            )}
            {shown.map(cat => {
              const M = meta(cat.id)
              return (
                <div key={cat.id} id={`cat-${cat.id}`} className="mb-10 scroll-mt-28">
                  <div className="mb-5 flex items-center gap-3.5">
                    <div className="grid h-[46px] w-[46px] place-items-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-brand-200">
                      <M.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="font-display text-[20px] font-medium leading-tight">{cat.label}</h2>
                      <p className="text-[13px] text-white/45">{M.text}</p>
                    </div>
                  </div>
                  <motion.div key={`${mode}-${cat.id}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="flex flex-col gap-2.5">
                    {cat.commands.map(cmd => (
                      <CommandRow
                        key={cmd.name}
                        cmd={cmd}
                        sign={sign}
                        q={q}
                        open={open === cmd.name}
                        onToggle={() => setOpen(v => (v === cmd.name ? null : cmd.name))}
                      />
                    ))}
                  </motion.div>
                </div>
              )
            })}

            {found === 0 && (
              <div className="rounded-xl border border-dashed border-white/10 py-16 text-center text-sm text-white/40">
                No commands match that search.
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
