"use client"

import { memo, useEffect, useMemo, useState } from "react"
import { Check, ChevronDown, Database, Link2, Server, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Announcement, compact, ShardInfo, StatusData, usePoll, useStatus } from "@/lib/site/live"
import { safeLink } from "@/lib/site/banner"
import { Band, PillButton, SpotCard } from "@/components/kit"
import { Counter } from "@/components/home/counter"
import { useLocale, useMessages, useT } from "@/components/site/locale"
import { statusMessages } from "@/lib/i18n/areas/status"
import { chromeMessages } from "@/lib/i18n/areas/chrome"

type Key = keyof typeof statusMessages.en
type Tr = (key: Key, vars?: Record<string, string | number>) => string
type Tone = "ok" | "warn" | "down" | "idle"
type Data = StatusData & { databases?: { name: string; online: boolean; latency: number }[] }

const SAMPLES = 60
const DOT: Record<Tone, string> = { ok: "bg-emerald-400", warn: "bg-amber-300", down: "bg-rose-500", idle: "bg-white/30" }

function ago(ms: number, t: Tr) {
  const s = Math.max(0, Math.round((Date.now() - ms) / 1000))
  if (s < 60) return t("status.ago.seconds", { n: s })
  const m = Math.round(s / 60)
  if (m < 60) return t(m === 1 ? "status.ago.minute" : "status.ago.minutes", { n: m })
  const h = Math.round(m / 60)
  if (h < 48) return t(h === 1 ? "status.ago.hour" : "status.ago.hours", { n: h })
  return t("status.ago.days", { n: Math.round(h / 24) })
}

/** Relative time that ticks on its own, so the page does not re-render every second. */
function Ago({ at, label }: { at: number; label: Key }) {
  const t = useMessages(statusMessages)
  const [, tick] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => !document.hidden && tick(n => n + 1), 1000)
    return () => clearInterval(timer)
  }, [])
  return <>{t(label, { time: ago(at, t) })}</>
}

/** Discord shard formula: (id >> 22) % total. */
const shardFor = (id: string, total: number) => Number((BigInt(id) >> BigInt(22)) % BigInt(total))
const valid = (id: string) => /^\d{17,20}$/.test(id)

function Spark({ points, online }: { points: number[]; online: boolean }) {
  const t = useMessages(statusMessages)
  if (points.length < 2) return <p className="grid h-12 place-items-center text-[11.5px] text-white/35">{t("status.collecting")}</p>
  const max = Math.max(...points) * 1.15 || 1
  const step = 200 / (points.length - 1)
  const line = points.map((v, i) => `${i ? "L" : "M"}${(i * step).toFixed(1)} ${(46 - (v / max) * 42).toFixed(1)}`).join("")
  return (
    <svg viewBox="0 0 200 48" preserveAspectRatio="none" className={cn("h-12 w-full", online ? "text-brand-300" : "text-rose-400")} role="img" aria-label={t("status.sparkLabel", { min: Math.min(...points), max: Math.max(...points) })}>
      <path d={`${line}V48H0Z`} fill="currentColor" opacity="0.12" />
      <path d={line} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

const ShardCard = memo(function ShardCard({ shard, points, mine, clustered }: { shard: ShardInfo; points: number[]; mine: boolean; clustered: boolean }) {
  const t = useMessages(statusMessages)
  return (
    <SpotCard
      id={`shard-${shard.id}`}
      className={cn("scroll-mt-28 p-5 !rounded-3xl [contain-intrinsic-size:auto_190px] [content-visibility:auto]", mine && "ring-2 ring-brand-300")}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-display text-[15px] font-semibold">Shard {shard.id}</h3>
        <span className="flex items-center gap-1.5 rounded-full bg-white/[0.05] px-2.5 py-1 text-[11.5px] text-white/70">
          <span className={cn("h-1.5 w-1.5 rounded-full", DOT[shard.online ? "ok" : "down"])} />
          {t(shard.online ? "status.online" : "status.offline")}
        </span>
      </div>
      {mine && <p className="mt-1 text-[12px] font-semibold text-brand-200">{t("status.yourServer")}</p>}
      <p className="mt-3 font-display text-[30px] font-semibold leading-none tabular-nums">
        {shard.online ? shard.latency : "—"}
        {shard.online && <span className="ml-1 text-[13px] font-medium text-white/40">ms</span>}
      </p>
      <div className="mt-3">
        <Spark points={points} online={shard.online} />
      </div>
      <p className="mt-3 flex flex-wrap gap-x-3 border-t border-white/[0.06] pt-3 text-[12px] text-white/50">
        <span>{t("status.shardServers", { n: compact(shard.servers) })}</span>
        <span>{t("status.shardMembers", { n: compact(shard.users) })}</span>
        {clustered && <span className="ml-auto">Cluster {shard.cluster}</span>}
      </p>
    </SpotCard>
  )
})

function Lookup({ total, id, onChange }: { total: number; id: string; onChange: (id: string) => void }) {
  const t = useMessages(statusMessages)
  const tr = useT()
  const [copied, setCopied] = useState(false)
  const shard = total && valid(id) ? shardFor(id, total) : null
  return (
    <div className="w-full max-w-[420px] text-left">
      <label className="flex h-12 items-center gap-3 rounded-full bg-black/40 pl-5 pr-2 ring-1 ring-inset ring-white/10 focus-within:ring-brand-300/60">
        <span aria-hidden className="font-mono text-[12px] font-semibold text-white/35">ID</span>
        <input
          value={id}
          onChange={e => onChange(e.target.value.replace(/\D/g, "").slice(0, 20))}
          placeholder={t("status.placeholder")}
          aria-label={tr("status.serverId")}
          inputMode="numeric"
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-white/35 md:text-[14px]"
        />
        {id && (
          <button type="button" onClick={() => onChange("")} aria-label={t("status.clear")} className="grid h-8 w-8 place-items-center rounded-full text-white/45 hover:bg-white/10 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        )}
      </label>
      <div className="mt-2 min-h-9 px-2 text-center text-[13px] text-white/60" role="status">
        {shard !== null ? (
          <span className="inline-flex flex-wrap items-center justify-center gap-2">
            <Check className="h-4 w-4 text-emerald-300" />
            <a href={`#shard-${shard}`} className="font-semibold text-white underline decoration-white/30 underline-offset-4">
              {t("status.onShard", { n: shard })}
            </a>
            <button
              type="button"
              onClick={() =>
                navigator.clipboard?.writeText(`${location.origin}/status?server=${id}`).then(() => {
                  setCopied(true)
                  setTimeout(() => setCopied(false), 1400)
                }, () => {})
              }
              className="inline-flex items-center gap-1 rounded-full bg-white/[0.07] px-2.5 py-1 text-[12px] hover:bg-white/[0.12]"
            >
              <Link2 className="h-3 w-3" />
              {t(copied ? "status.copied" : "status.copyLink")}
            </button>
          </span>
        ) : id.length >= 20 || (id && id.length < 17) ? (
          <span className="text-white/35">{t("status.idLength")}</span>
        ) : (
          <span className="text-[12px] text-white/35">{tr("status.serverIdHelp")}</span>
        )}
      </div>
    </div>
  )
}

function Incident({ item }: { item: Announcement }) {
  const t = useMessages(statusMessages)
  const locale = useLocale()
  const [open, setOpen] = useState(item.status !== "resolved")
  const date = (v: string) => {
    const d = new Date(v)
    return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString(locale === "es" ? "es-MX" : "en-US", { day: "numeric", month: "short", year: "numeric" })
  }
  const link = item.link ? safeLink(item.link) : null
  return (
    <li className="border-b border-white/[0.07] last:border-0">
      <button type="button" aria-expanded={open} onClick={() => setOpen(v => !v)} className="flex w-full flex-wrap items-center gap-x-4 gap-y-1 py-4 text-left">
        <span className="w-[104px] shrink-0 font-mono text-[12px] text-white/40">{date(item.createdAt)}</span>
        <span className="min-w-0 flex-1 basis-40 break-words text-[14.5px] font-semibold">{item.title}</span>
        <span className="flex items-center gap-1.5 rounded-full bg-white/[0.06] px-2.5 py-1 text-[11.5px] text-white/70">
          <span className={cn("h-1.5 w-1.5 rounded-full", DOT[item.status === "resolved" ? "ok" : "warn"])} />
          {item.kind === "maintenance" && `${t("status.maintenance")} · `}
          {t(`status.state.${item.status}` as Key)}
        </span>
        <ChevronDown className={cn("h-4 w-4 text-white/35 transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="pb-5 sm:pl-[120px]">
          <p className="whitespace-pre-line break-words text-[13.5px] leading-relaxed text-white/60">{item.description}</p>
          <p className="mt-3 text-[12px] text-white/35">
            {item.affectedComponents?.length > 0 && `${t("status.affected")}: ${item.affectedComponents.join(", ")} · `}
            {t("status.lastUpdate", { time: date(item.updatedAt) })}
          </p>
          {link && (
            <a href={link} target={link.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="mt-2 inline-block text-[13px] text-brand-200 hover:underline">
              {t("status.details")}
            </a>
          )}
        </div>
      )}
    </li>
  )
}

export function StatusView() {
  const { data: raw, error, updated } = useStatus()
  const data = raw as Data | null
  const outages = usePoll<Announcement[]>("/outages", 60000)
  const t = useMessages(statusMessages)
  const tr = useMessages(chromeMessages)
  const [id, setId] = useState("")
  const [history, setHistory] = useState<Record<number, number[]>>({})
  const [shownIncidents, setShownIncidents] = useState(8)

  useEffect(() => setId((new URLSearchParams(location.search).get("server") ?? "").replace(/\D/g, "").slice(0, 20)), [])
  const lookup = (value: string) => {
    setId(value)
    window.history.replaceState(window.history.state, "", valid(value) ? `?server=${value}` : location.pathname)
  }

  // Sparklines only hold what this visit has collected.
  useEffect(() => {
    if (!raw || !updated) return
    setHistory(h => Object.fromEntries(raw.shards.map(s => [s.id, s.online ? [...(h[s.id] ?? []), s.latency].slice(-SAMPLES) : (h[s.id] ?? [])])))
  }, [raw, updated])

  const incidents = useMemo(
    () =>
      (Array.isArray(outages.data) ? outages.data : [])
        .map(o => ({ ...o, kind: o.kind ?? ("incident" as const) }))
        .filter(o => o.kind === "incident" || o.kind === "maintenance"),
    [outages.data],
  )

  const shards = data?.shards ?? []
  const total = data ? data.totalShards || shards.length : 0
  const mine = total && valid(id) ? shardFor(id, total) : null
  const ordered = mine === null ? shards : [...shards].sort((a, b) => Number(b.id === mine) - Number(a.id === mine))
  const active = incidents.filter(i => i.status !== "resolved")
  const clustered = new Set(shards.map(s => s.cluster)).size > 1

  const [tone, verdict]: [Tone, Key] =
    error ? ["down", "status.unavailable"]
    : !data ? ["idle", "status.checking"]
    : total && data.shardsOnline === 0 ? ["down", "status.major"]
    : !data.operational || data.shardsOnline < total ? ["warn", "status.degraded"]
    : active.some(i => i.kind === "incident") ? ["warn", "status.incident"]
    : active.length ? ["warn", "status.inMaintenance"]
    : ["ok", "status.allGood"]

  const stats = [
    { label: t("status.servers"), value: data?.servers, sub: t("status.acrossShards", { n: total || "—" }) },
    { label: t("status.members"), value: data?.users, sub: t("status.acrossServers") },
    { label: t("status.commands"), value: data?.commands, sub: t("status.available") },
    { label: t("status.latency"), value: data?.latency, suffix: "ms", sub: data ? t("status.speed", { fastest: data.fastest, slowest: data.slowest }) : "—" },
  ]

  return (
    <>
      <header className="ui-rise mx-auto flex max-w-[900px] flex-col items-center px-5 pb-20 pt-12 text-center md:pb-32 md:pt-20">
        <span aria-hidden className="relative mb-7 grid h-16 w-16 place-items-center rounded-full bg-white/[0.04] ring-1 ring-inset ring-white/10">
          {tone === "ok" && <span className="ui-loop absolute h-5 w-5 animate-ping rounded-full bg-emerald-400/40 [animation-duration:2.4s]" />}
          <span className={cn("h-4 w-4 rounded-full shadow-[0_0_24px_2px_currentColor]", DOT[tone], tone === "ok" ? "text-emerald-400/60" : tone === "down" ? "text-rose-500/60" : tone === "warn" ? "text-amber-300/60" : "text-transparent")} />
        </span>
        <h1 className="ui-title text-balance font-display text-[36px] font-semibold leading-[1.08] tracking-[-0.035em] md:text-[60px]" role="status">
          {t(verdict)}
        </h1>
        <p className="mt-4 text-[14px] text-white/50">
          {updated ? <Ago at={updated} label="status.updated" /> : t("status.lead")}
          {error && data && ` · ${t("status.stale")}`}
        </p>
        <div className="mt-8 flex w-full justify-center">
          <Lookup total={total} id={id} onChange={lookup} />
        </div>
      </header>

      <Band lazy={false} bodyClassName="!pt-10">
        <div className="mx-auto max-w-[1100px] px-5 md:px-10">
          <dl className="grid grid-cols-2 gap-y-8 text-center lg:grid-cols-4">
            {stats.map(s => (
              <div key={s.label} className="min-w-0 px-2">
                <dt className="text-[12.5px] text-white/45">{s.label}</dt>
                <dd className="mt-1 font-display text-[34px] font-semibold tabular-nums tracking-tight md:text-[44px]">
                  {s.value === undefined ? "—" : <Counter value={s.value} />}
                  {s.value !== undefined && s.suffix && <span className="ml-1 text-base text-white/40">{s.suffix}</span>}
                </dd>
                <dd className="text-[12px] text-white/35">{s.sub}</dd>
              </div>
            ))}
          </dl>

          {data && (
            <section className="mt-14" aria-label={t("status.systems")}>
              <SpotCard className="p-5 md:p-8">
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="font-display text-xl font-semibold">{t("status.systems")}</h2>
                  <p className="text-[12.5px] text-white/45">{t("status.shardsUp", { n: data.shardsOnline, total })}</p>
                </div>
                <div className="mt-4 flex gap-[2px]">
                  {shards.map(s => (
                    <a
                      key={s.id}
                      href={`#shard-${s.id}`}
                      title={`Shard ${s.id}: ${s.online ? `${s.latency}ms` : t("status.offline")}`}
                      aria-label={`Shard ${s.id}: ${s.online ? t("status.online") : t("status.offline")}`}
                      className="group flex h-9 min-w-0 flex-1 items-center"
                    >
                      <span className={cn("w-full rounded-[3px] transition-transform group-hover:scale-y-125", DOT[s.online ? "ok" : "down"], mine === s.id ? "h-7 ring-2 ring-white" : "h-4 opacity-80")} />
                    </a>
                  ))}
                </div>
                <ul className="mt-4 divide-y divide-white/[0.06]">
                  {[
                    { name: t("status.gateway"), online: data.shardsOnline === total, latency: data.latency, Icon: Server },
                    ...(data.databases ?? []).map(d => ({ name: t("status.database", { name: d.name }), online: d.online, latency: d.latency, Icon: Database })),
                  ].map(row => (
                    <li key={row.name} className="flex items-center gap-3 py-3 text-[13.5px]">
                      <row.Icon className="h-4 w-4 shrink-0 text-brand-300" />
                      <span className="min-w-0 flex-1 truncate text-white/80">{row.name}</span>
                      {row.online && <span className="font-mono text-[12px] tabular-nums text-white/40">{row.latency}ms</span>}
                      <span className="flex items-center gap-1.5 text-[12.5px] text-white/70">
                        <span className={cn("h-1.5 w-1.5 rounded-full", DOT[row.online ? "ok" : "warn"])} />
                        {t(row.online ? "status.operational" : "status.disrupted")}
                      </span>
                    </li>
                  ))}
                </ul>
              </SpotCard>
            </section>
          )}

          <section className="mt-16">
            <h2 className="font-display text-2xl font-semibold tracking-tight">Shards</h2>
            <p className="mt-1 text-[13px] text-white/45">
              {t("status.sparkNote")}
              {data && data.lastRestart > 1e12 && (
                <>
                  {" · "}
                  <Ago at={data.lastRestart} label="status.lastRestart" />
                </>
              )}
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {ordered.map(s => (
                <ShardCard key={s.id} shard={s} points={history[s.id] ?? []} mine={mine === s.id} clustered={clustered} />
              ))}
              {!data && Array.from({ length: 3 }, (_, i) => <div key={i} className="h-[190px] rounded-3xl border border-white/[0.05] bg-white/[0.02]" />)}
            </div>
          </section>
        </div>
      </Band>

      <Band tone="sky" lazy={false}>
        <section className="mx-auto max-w-[860px] px-5 md:px-10">
          <h2 className="text-center font-display text-[28px] font-semibold tracking-tight md:text-[36px]">{t("status.history")}</h2>
          {incidents.length ? (
            <ul className="mt-8">
              {incidents.slice(0, shownIncidents).map(i => (
                <Incident key={i.id} item={i} />
              ))}
            </ul>
          ) : (
            <p className="mt-6 text-center text-[14px] text-white/55">
              {outages.data ? t("status.noIncidents") : outages.error ? t("status.historyError") : t("status.checking")}
            </p>
          )}
          {incidents.length > shownIncidents && (
            <div className="mt-6 flex justify-center">
              <PillButton variant="glass" size="sm" onClick={() => setShownIncidents(incidents.length)}>
                {t("status.showAll", { n: incidents.length })}
              </PillButton>
            </div>
          )}
          <div className="mt-10 flex justify-center">
            <PillButton variant="glass" size="sm" href="/changelog">
              {tr("changelog")}
            </PillButton>
          </div>
        </section>
      </Band>
    </>
  )
}
