"use client"

import { useCallback, useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import {
  AtSign, BarChart3, Bitcoin, Check, ChevronDown, Coins, Command, Gamepad2, Gift, Hammer, Image as ImageIcon, Info,
  LayoutGrid, Mic, Music2, Rss, Search, SearchX, Settings2, Shield, ShieldCheck, Smile, Sparkles, StickyNote, Ticket,
  Users, Wrench, X, type LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import type { Catalog } from "@/lib/commands/catalog"
import { Band, PageHeader, PillButton, Segmented } from "@/components/kit"
import { useSite } from "@/components/site/settings"
import { PREFIX_NOTICE_ENABLED, PrefixWarning } from "@/components/site/prefix-notice"
import { useLocale, useMessages } from "@/components/site/locale"
import { CATEGORY_ES, commandsMessages } from "@/lib/i18n/areas/commands"
import { buildEntries, rank, SIGN, type Entry, type Mode } from "./model"
import { CommandRow, usePermissionLabel } from "./row"

const ICONS: Record<string, LucideIcon> = {
  config: Settings2, roles: Users, community: Sparkles, levels: BarChart3, giveaways: Gift, voice: Mic, tickets: Ticket,
  emoji: Smile, sticker: StickyNote, moderation: Hammer, security: ShieldCheck, music: Music2, lastfm: Music2,
  socials: AtSign, feeds: Rss, lookup: Search, media: ImageIcon, games: Gamepad2, gaming: Gamepad2, economy: Coins,
  crypto: Bitcoin, toolkit: Wrench, donator: Sparkles, utility: Wrench, information: Info, fun: Smile,
}
const GROUPS: [string, string[]][] = [
  ["Server Management", ["config", "roles", "community", "levels", "giveaways", "voice", "tickets", "emoji", "sticker"]],
  ["Moderation & Security", ["moderation", "security"]],
  ["Music", ["music", "lastfm"]],
  ["Integrations", ["socials", "feeds"]],
  ["Fun & Utility", []],
]
const ALL = "all"
const NONE = "__none__"
const PAGE = 40

/** Category list with one highlight that glides to the hovered or selected row. */
function Rail({
  groups,
  current,
  counts,
  total,
  label,
  onPick,
}: {
  groups: { group: string; ids: string[] }[]
  current: string
  counts: Map<string, number>
  total: number
  label: (id: string) => string
  onPick: (id: string) => void
}) {
  const t = useMessages(commandsMessages)
  const box = useRef<HTMLDivElement>(null)
  const glide = useRef<HTMLSpanElement>(null)
  const [hover, setHover] = useState<string | null>(null)

  useLayoutEffect(() => {
    const el = box.current?.querySelector<HTMLElement>(`[data-cat="${hover ?? current}"]`)
    const bar = glide.current!
    bar.style.opacity = el ? "1" : "0"
    if (el) bar.style.transform = `translateY(${el.offsetTop}px)`
  })

  const row = (id: string, name: string, Icon: LucideIcon, count: number) => (
    <button
      key={id}
      type="button"
      data-cat={id}
      aria-current={current === id}
      disabled={!count}
      onMouseEnter={() => setHover(id)}
      onClick={() => onPick(id)}
      className={cn(
        "relative flex h-10 w-full items-center gap-3 rounded-xl px-2 text-left text-[13.5px] transition-colors disabled:pointer-events-none disabled:opacity-30",
        current === id ? "text-white" : "text-white/60 hover:text-white",
      )}
    >
      <span className={cn("grid h-7 w-7 shrink-0 place-items-center rounded-lg", current === id ? "bg-brand-500/35 text-brand-50" : "bg-white/[0.05] text-white/50")}>
        <Icon className="h-3.5 w-3.5" />
      </span>
      <span className="min-w-0 truncate">{name}</span>
      <span className="ml-auto pr-1 font-mono text-[11.5px] tabular-nums text-white/35">{count}</span>
    </button>
  )

  return (
    <div ref={box} className="relative" onMouseLeave={() => setHover(null)}>
      <span
        ref={glide}
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-10 rounded-xl bg-white/[0.07] opacity-0 ring-1 ring-inset ring-white/[0.09] transition-transform duration-200 ease-out motion-reduce:transition-none"
      />
      {row(ALL, t("cmd.all"), LayoutGrid, total)}
      {groups.map(g => (
        <div key={g.group}>
          <p className="px-2 pb-1 pt-4 text-[11.5px] text-white/30">{t(`group.${g.group}` as keyof typeof commandsMessages.en)}</p>
          {g.ids.map(id => row(id, label(id), ICONS[id] ?? Command, counts.get(id) ?? 0))}
        </div>
      ))}
    </div>
  )
}

function PermissionsFilter({ all, value, onChange }: { all: string[]; value: string[]; onChange: (v: string[]) => void }) {
  const t = useMessages(commandsMessages)
  const permissionLabel = usePermissionLabel()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const close = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    document.addEventListener("pointerdown", close)
    document.addEventListener("keydown", esc)
    return () => {
      document.removeEventListener("pointerdown", close)
      document.removeEventListener("keydown", esc)
    }
  }, [open])

  const option = (id: string, name: string) => {
    const on = value.includes(id)
    return (
      <button
        key={id}
        type="button"
        role="checkbox"
        aria-checked={on}
        onClick={() => onChange(on ? value.filter(x => x !== id) : [...value, id])}
        className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] text-white/80 hover:bg-white/[0.06]"
      >
        <span className={cn("grid h-4 w-4 shrink-0 place-items-center rounded-[5px] border", on ? "border-brand-300 bg-brand-500" : "border-white/25")}>
          {on && <Check className="h-3 w-3 text-white" />}
        </span>
        {name}
      </button>
    )
  }

  return (
    <div ref={ref} className="sm:relative">
      <button
        type="button"
        aria-expanded={open}
        aria-label={t("cmd.permissions")}
        onClick={() => setOpen(v => !v)}
        className={cn(
          "flex h-10 items-center gap-1.5 rounded-xl px-3 text-[13px] font-semibold ring-1 ring-inset transition-colors",
          value.length ? "bg-brand-500/25 text-brand-50 ring-brand-300/40" : "text-white/65 ring-white/[0.08] hover:text-white",
        )}
      >
        <Shield className="h-4 w-4" />
        <span className="hidden sm:inline">{t("cmd.permissions")}</span>
        {value.length > 0 && <span className="font-mono text-[12px]">{value.length}</span>}
      </button>
      {open && (
        <div className="ui-rise absolute inset-x-0 top-[calc(100%+8px)] z-40 max-h-[min(60vh,460px)] overflow-y-auto overscroll-contain rounded-2xl border border-white/10 bg-[#14111d] p-2 shadow-2xl sm:left-auto sm:w-[480px]" style={{ animationDuration: "0.2s" }}>
          {option(NONE, `${t("cmd.noPermissions")} (${t("cmd.anyone")})`)}
          <p className="border-t border-white/[0.07] px-2.5 pb-1 pt-2.5 text-[11.5px] text-white/35">{t("cmd.discordPermissions")}</p>
          <div className="grid grid-cols-1 min-[420px]:grid-cols-2">{all.map(p => option(p, permissionLabel(p)))}</div>
          <div className="mt-1.5 flex justify-end border-t border-white/[0.07] px-1 pt-2">
            <button type="button" onClick={() => onChange([])} className="rounded-lg px-2.5 py-1 text-[12px] text-white/50 hover:text-white">
              {t("cmd.clearAll")}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export function CommandsView({ catalog }: { catalog: Catalog }) {
  const site = useSite()
  const t = useMessages(commandsMessages)
  const locale = useLocale()
  const [mode, setMode] = useState<Mode>("slash")
  const [category, setCategory] = useState(ALL)
  const [query, setQuery] = useState("")
  const [perms, setPerms] = useState<string[]>([])
  const [open, setOpen] = useState<{ key: string; sub: string | null } | null>(null)
  const [limit, setLimit] = useState(PAGE)
  const [ready, setReady] = useState(false)
  const search = useRef<HTMLInputElement>(null)
  const sheet = useRef<HTMLDialogElement>(null)
  const results = useRef<HTMLDivElement>(null)
  const more = useRef<HTMLDivElement>(null)
  const jump = useRef<string | null>(null)

  const labels = useMemo(() => new Map(catalog.categories.map(c => [c.id, c.label])), [catalog])
  const label = (id: string) => (locale === "es" && CATEGORY_ES[id]) || labels.get(id) || id

  const groups = useMemo(() => {
    const known = new Set(GROUPS.flatMap(g => g[1]))
    const ids = catalog.categories.map(c => c.id)
    return GROUPS.map(([group, list]) => ({
      group,
      ids: list.length ? list.filter(id => ids.includes(id)) : ids.filter(id => !known.has(id)),
    })).filter(g => g.ids.length)
  }, [catalog])

  const entries = useMemo(() => {
    const order = groups.flatMap(g => g.ids)
    return buildEntries(catalog, mode).sort((a, b) => order.indexOf(a.category) - order.indexOf(b.category))
  }, [catalog, mode, groups])

  const allPerms = useMemo(() => [...new Set(catalog.categories.flatMap(c => c.commands.flatMap(cmd => cmd.permissions)))].sort(), [catalog])

  const deferred = useDeferredValue(query)
  const terms = useMemo(() => deferred.trim().toLowerCase().replace(/^[,/]\s*/, "").split(/\s+/).filter(Boolean), [deferred])

  const matched = useMemo(
    () =>
      entries.filter(
        e =>
          (!perms.length || (e.permissions.length ? e.permissions.some(p => perms.includes(p)) : perms.includes(NONE))) &&
          terms.every(k => e.text.includes(k)),
      ),
    [entries, perms, terms],
  )
  const counts = useMemo(() => {
    const m = new Map<string, number>()
    for (const e of matched) m.set(e.category, (m.get(e.category) ?? 0) + 1)
    return m
  }, [matched])

  const current = category !== ALL && counts.get(category) ? category : ALL
  const shown = useMemo(() => {
    const list = current === ALL ? matched : matched.filter(e => e.category === current)
    return terms.length ? list.map(e => [rank(e, terms), e] as const).sort((a, b) => a[0] - b[0]).map(x => x[1]) : list
  }, [matched, current, terms])
  const subTotal = useMemo(() => shown.reduce((n, e) => n + e.subs.length, 0), [shown])

  // Read the URL once: ?type, ?q, ?category, ?cmd (and old #name links).
  useEffect(() => {
    const p = new URLSearchParams(location.search)
    const type: Mode = p.get("type") === "prefix" ? "prefix" : "slash"
    const target = p.get("cmd") || decodeURIComponent(location.hash.slice(1))
    setMode(type)
    setQuery(p.get("q") ?? "")
    setCategory(p.get("category") ?? ALL)
    if (target) {
      const list = buildEntries(catalog, type)
      const hit = list.find(e => e.path === target || e.name === target) ?? list.find(e => e.subs.some(s => s.path === target))
      if (hit) {
        const sub = hit.subs.find(s => s.path === target)?.path ?? null
        setCategory(hit.category)
        setOpen({ key: hit.key, sub })
        jump.current = hit.key
      } else setQuery(target)
    }
    setReady(true)
  }, [catalog])

  useEffect(() => {
    if (!ready) return
    const p = new URLSearchParams()
    if (mode === "prefix") p.set("type", "prefix")
    if (query) p.set("q", query)
    if (category !== ALL) p.set("category", category)
    if (open) {
      const e = entries.find(x => x.key === open.key)
      if (e) p.set("cmd", open.sub ?? e.path)
    }
    const s = p.toString()
    history.replaceState(history.state, "", s ? `?${s}` : location.pathname)
  }, [ready, mode, query, category, open, entries])

  // Deep link: render far enough to include the command, then scroll to it.
  useEffect(() => {
    if (!jump.current) return
    const index = shown.findIndex(e => e.key === jump.current)
    if (index < 0) return
    if (index >= limit) return setLimit(index + PAGE)
    const el = document.getElementById(jump.current)
    jump.current = null
    el?.scrollIntoView({ block: "center" })
  }, [shown, limit])

  useEffect(() => {
    const el = more.current
    if (!el) return
    const observer = new IntersectionObserver(([e]) => e.isIntersecting && setLimit(n => n + PAGE), { rootMargin: "600px" })
    observer.observe(el)
    return () => observer.disconnect()
    // Re-observe after each page so a still-visible sentinel fires again.
  }, [limit, shown])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = document.activeElement as HTMLElement | null
      const typing = !!el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName))
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing && !e.ctrlKey && !e.metaKey)) {
        e.preventDefault()
        search.current?.focus()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  /** Back to the first page, and to the top of the list if it has scrolled away. */
  const reset = () => {
    setLimit(PAGE)
    setOpen(null)
    jump.current = null
    const top = results.current?.getBoundingClientRect().top ?? 0
    if (top < 0) window.scrollBy({ top: top - 220 })
  }
  const pick = (id: string) => {
    setCategory(id)
    reset()
    sheet.current?.close()
  }
  const toggle = useCallback((key: string, sub?: string | null) => {
    setOpen(o => (sub === undefined ? (o?.key === key ? null : { key, sub: null }) : { key, sub }))
  }, [])

  const rail = { groups, current, counts, total: matched.length, label, onPick: pick }
  const CurrentIcon = current === ALL ? LayoutGrid : (ICONS[current] ?? Command)
  const visible: Entry[] = shown.slice(0, limit)

  return (
    <>
      <PageHeader center icon={<Command className="h-5 w-5" />} title={t("cmd.headline")} lead={t("cmd.lead", { name: site.name })} className="!pb-20 md:!pb-28 [&>hr]:hidden" />
      <Band lazy={false} bodyClassName="!pt-8 !pb-16">
        <div className="mx-auto max-w-[1200px] px-3 sm:px-5 md:px-10">
          <div className="sticky top-[76px] z-30 md:top-[84px]">
            <div className="ui-glass relative rounded-[22px] p-2">
              <div className="flex flex-col gap-2 md:flex-row md:items-center">
                <label className="flex h-11 min-w-0 flex-1 items-center gap-2.5 rounded-xl bg-black/40 px-3.5 ring-1 ring-inset ring-white/[0.08] focus-within:ring-brand-300/60">
                  <Search className="h-4 w-4 shrink-0 text-white/40" />
                  <input
                    ref={search}
                    type="text"
                    enterKeyHint="search"
                    autoComplete="off"
                    spellCheck={false}
                    maxLength={100}
                    value={query}
                    onChange={e => {
                      setQuery(e.target.value)
                      reset()
                    }}
                    onKeyDown={e => {
                      if (e.key !== "Escape") return
                      if (query) setQuery("")
                      else e.currentTarget.blur()
                    }}
                    placeholder={t(`cmd.search.${mode}`, { total: entries.length })}
                    aria-label={t(`cmd.search.${mode}`, { total: entries.length })}
                    className="min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-white/35 md:text-[14px]"
                  />
                  {query ? (
                    <button
                      type="button"
                      onClick={() => {
                        setQuery("")
                        reset()
                        search.current?.focus()
                      }}
                      aria-label={t("cmd.clear")}
                      className="grid h-7 w-7 place-items-center rounded-full text-white/45 hover:bg-white/10 hover:text-white"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  ) : (
                    <kbd className="hidden rounded-md border border-white/15 px-1.5 font-mono text-[11px] text-white/40 md:inline">/</kbd>
                  )}
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => sheet.current?.showModal()}
                    aria-haspopup="dialog"
                    className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-xl px-3 text-[13px] font-semibold text-white/85 ring-1 ring-inset ring-white/[0.08] lg:hidden"
                  >
                    <CurrentIcon className="h-4 w-4 shrink-0 text-brand-200" />
                    <span className="truncate">{current === ALL ? t("cmd.all") : label(current)}</span>
                    <ChevronDown className="ml-auto h-4 w-4 shrink-0 text-white/40" />
                  </button>
                  <Segmented
                    label={t("cmd.type")}
                    value={mode}
                    onChange={m => {
                      setMode(m)
                      reset()
                    }}
                    options={(["slash", "prefix"] as Mode[]).map(m => ({ value: m, label: t(`cmd.mode.${m}`) }))}
                    className="shrink-0 md:w-[190px]"
                  />
                  <PermissionsFilter
                    all={allPerms}
                    value={perms}
                    onChange={v => {
                      setPerms(v)
                      reset()
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[236px_minmax(0,1fr)]">
            <aside className="scrollbar-hide hidden self-start overflow-y-auto pb-6 lg:sticky lg:top-[164px] lg:block lg:max-h-[calc(100vh-180px)]">
              <Rail {...rail} />
            </aside>

            <div ref={results} className="min-h-[60vh] min-w-0">
              {mode === "prefix" && PREFIX_NOTICE_ENABLED && (
                <PrefixWarning
                  onSwitch={() => {
                    setMode("slash")
                    reset()
                  }}
                />
              )}
              <p className="mb-3 px-1 text-[12.5px] text-white/45" role="status">
                {t(shown.length === 1 ? "cmd.count.one" : "cmd.count", { n: shown.length })}
                {subTotal > 0 && ` · ${t(subTotal === 1 ? "cmd.subcommand" : "cmd.subcommands", { n: subTotal })}`}
              </p>

              <div className="flex flex-col gap-2">
                {visible.map((e, i) => {
                  const head = !terms.length && e.category !== visible[i - 1]?.category
                  const Icon = ICONS[e.category] ?? Command
                  return (
                    <div key={`${mode}:${e.key}`} className="contents">
                      {head && (
                        <div className={cn("flex items-center gap-3.5 px-1 pb-2", i && "pt-7")}>
                          <span className="ui-hairline grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-500/15 text-brand-200">
                            <Icon className="h-5 w-5" />
                          </span>
                          <div className="min-w-0">
                            <h2 className="font-display text-[19px] font-semibold leading-tight tracking-tight">{label(e.category)}</h2>
                            {commandsMessages.en[`mod.${e.category}` as keyof typeof commandsMessages.en] && (
                              <p className="text-[12.5px] text-white/45">{t(`mod.${e.category}` as keyof typeof commandsMessages.en)}</p>
                            )}
                          </div>
                        </div>
                      )}
                      <CommandRow
                        entry={e}
                        mode={mode}
                        terms={terms}
                        tag={terms.length ? label(e.category) : undefined}
                        open={open?.key === e.key}
                        sub={open?.key === e.key ? open.sub : null}
                        onToggle={toggle}
                      />
                    </div>
                  )
                })}
              </div>
              {limit < shown.length && (
                <div ref={more} className="flex justify-center pt-5">
                  <PillButton variant="glass" size="sm" onClick={() => setLimit(n => n + PAGE)}>
                    {t("cmd.more")}
                  </PillButton>
                </div>
              )}

              {!shown.length && (
                <div className="flex flex-col items-center rounded-[28px] border border-dashed border-white/10 px-6 py-16 text-center">
                  <SearchX className="h-8 w-8 text-brand-300/70" />
                  <p className="mt-4 break-all text-[15px] text-white/75">
                    {query ? t("cmd.noMatchFor", { q: `${SIGN[mode]}${terms.join(" ")}` }) : t("cmd.noMatch")}
                  </p>
                  <PillButton
                    variant="glass"
                    size="sm"
                    className="mt-5"
                    onClick={() => {
                      setQuery("")
                      setPerms([])
                      reset()
                    }}
                  >
                    {t("cmd.clearFilters")}
                  </PillButton>
                </div>
              )}
            </div>
          </div>
        </div>
      </Band>

      <dialog
        ref={sheet}
        className="ui-sheet"
        aria-label={t("cmd.categories")}
        onClick={e => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <div className="p-4 pb-8">
          <div className="mb-2 flex items-center justify-between px-2">
            <p className="font-display text-lg font-semibold">{t("cmd.categories")}</p>
            <button type="button" onClick={() => sheet.current?.close()} aria-label={t("cmd.close")} className="grid h-10 w-10 place-items-center rounded-full bg-white/[0.06]">
              <X className="h-4 w-4" />
            </button>
          </div>
          <Rail {...rail} />
        </div>
      </dialog>
    </>
  )
}
