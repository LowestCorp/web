"use client"

import { useEffect, useMemo, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Activity, Database, Gauge, Hash, Megaphone, Server, ShieldAlert, SignalHigh, TriangleAlert, Users, Wrench } from "lucide-react"
import { cn } from "@/lib/utils"
import { Announcement, compact, ShardInfo, useAnnouncements, useStatus } from "@/lib/api/live"
import { Counter } from "@/components/home/counter"

function ago(ms: number) {
  const s = Math.max(0, Math.round((Date.now() - ms) / 1000))
  if (s < 60) return `${s}s ago`
  const m = Math.round(s / 60)
  if (m < 60) return `${m} minute${m === 1 ? "" : "s"} ago`
  const h = Math.round(m / 60)
  if (h < 48) return `${h} hour${h === 1 ? "" : "s"} ago`
  return `${Math.round(h / 24)} days ago`
}

function useNow(every = 1000) {
  const [, set] = useState(0)
  useEffect(() => {
    const t = setInterval(() => set(n => n + 1), every)
    return () => clearInterval(t)
  }, [every])
}

/** Shard según el ID del servidor: (id >> 22) % total. */
function shardFor(guildId: string, total: number) {
  try {
    return Number((BigInt(guildId) >> BigInt(22)) % BigInt(total))
  } catch {
    return null
  }
}

function Stat({ icon: Icon, label, value, sub, delay }: { icon: typeof Activity; label: string; value: React.ReactNode; sub: string; delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
      className="relative overflow-hidden rounded-2xl border border-white/[0.07] bg-gradient-to-br from-white/[0.04] to-transparent p-4"
    >
      <div className="flex items-start gap-3">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-white/[0.05] text-brand-200">
          <Icon className="h-4 w-4" />
        </span>
        <div>
          <p className="text-xs text-white/45">{label}</p>
          <p className="mt-0.5 font-display text-2xl font-semibold tabular-nums">{value}</p>
          <p className="mt-1 text-[11.5px] text-white/35">{sub}</p>
        </div>
      </div>
    </motion.div>
  )
}

function ShardCard({ shard, highlight }: { shard: ShardInfo; highlight: boolean }) {
  return (
    <motion.div
      layout
      id={`shard-${shard.id}`}
      className={cn(
        "scroll-mt-32 rounded-xl border bg-white/[0.02] px-3.5 py-3 transition-colors",
        highlight ? "border-brand-300/70 bg-brand-500/10 shadow-[0_0_30px_-10px_rgba(155,127,224,0.9)]" : "border-white/[0.07]",
      )}
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold">Shard {shard.id}</p>
        <span className="relative flex h-2 w-2">
          {shard.online && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400/50" />}
          <span className={cn("relative inline-flex h-2 w-2 rounded-full", shard.online ? "bg-emerald-400" : "bg-rose-500")} />
        </span>
      </div>
      <div className="mt-2 flex items-center gap-3 text-xs text-white/60">
        <span className={cn("flex items-center gap-1", shard.online ? "text-emerald-300" : "text-rose-300")}>
          <SignalHigh className="h-3.5 w-3.5" /> {shard.online ? `${shard.latency}ms` : "offline"}
        </span>
        <span className="ml-auto flex items-center gap-1">
          <Server className="h-3 w-3 text-white/35" /> {compact(shard.servers)}
        </span>
        <span className="flex items-center gap-1">
          <Users className="h-3 w-3 text-white/35" /> {compact(shard.users)}
        </span>
      </div>
    </motion.div>
  )
}

const KIND = {
  incident: { icon: TriangleAlert, color: "text-amber-300", label: "Incident" },
  maintenance: { icon: Wrench, color: "text-sky-300", label: "Maintenance" },
  announcement: { icon: Megaphone, color: "text-brand-200", label: "Announcement" },
  update: { icon: Megaphone, color: "text-emerald-300", label: "Update" },
}

const STATUS_COLOR: Record<Announcement["status"], string> = {
  investigating: "bg-amber-400/15 text-amber-200",
  identified: "bg-orange-400/15 text-orange-200",
  monitoring: "bg-sky-400/15 text-sky-200",
  resolved: "bg-emerald-400/15 text-emerald-200",
}

function Announcements() {
  const { data } = useAnnouncements()
  const items = data?.items ?? []
  if (!items.length) return null

  return (
    <section className="mt-12">
      <h2 className="text-sm font-semibold text-white/80">Announcements & incidents</h2>
      <div className="mt-4 space-y-3">
        {items.slice(0, 8).map(a => {
          const k = KIND[a.kind] ?? KIND.incident
          return (
            <motion.article
              key={a.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5"
            >
              <div className="flex flex-wrap items-center gap-2">
                <k.icon className={cn("h-4 w-4", k.color)} />
                <h3 className="font-medium">{a.title}</h3>
                <span className="text-[11px] uppercase tracking-wider text-white/35">{k.label}</span>
                {a.kind === "incident" || a.kind === "maintenance" ? (
                  <span className={cn("ml-auto rounded-full px-2 py-0.5 text-[11px] capitalize", STATUS_COLOR[a.status])}>{a.status}</span>
                ) : null}
              </div>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-white/60">{a.description}</p>
              <p className="mt-3 text-xs text-white/35">
                {new Date(a.createdAt).toLocaleString("en-US")}
                {a.affectedComponents?.length ? ` · ${a.affectedComponents.join(", ")}` : ""}
                {a.link && (
                  <>
                    {" · "}
                    <a href={a.link} target="_blank" rel="noreferrer" className="text-brand-300 hover:text-brand-200">
                      details
                    </a>
                  </>
                )}
              </p>
            </motion.article>
          )
        })}
      </div>
    </section>
  )
}

export default function StatusPage() {
  const { data, error, updated } = useStatus()
  const [guildId, setGuildId] = useState("")
  const [hover, setHover] = useState<number | null>(null)
  useNow(1000)

  const found = useMemo(() => {
    if (!data || !/^\d{17,20}$/.test(guildId.trim())) return null
    return shardFor(guildId.trim(), data.totalShards || data.shards.length || 1)
  }, [guildId, data])

  useEffect(() => {
    if (found !== null) document.getElementById(`shard-${found}`)?.scrollIntoView({ behavior: "smooth", block: "center" })
  }, [found])

  const shards = data?.shards ?? []
  const incident = data && (!data.operational || data.incidents > 0)

  return (
    <div className="mx-auto max-w-5xl px-5 pb-10 pt-12">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-brand-200">
            <Activity className="h-5 w-5" />
          </span>
          <h1 className="mt-5 font-display text-4xl font-semibold tracking-tight">Status</h1>
          <p className="mt-2 text-sm text-white/50">Check lowest&apos;s status and find your server&apos;s shard.</p>
        </div>
        <label className="relative block w-full md:w-80">
          <Hash className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
          <input
            value={guildId}
            onChange={e => setGuildId(e.target.value.replace(/\D/g, ""))}
            placeholder="Paste your server ID"
            inputMode="numeric"
            className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03] py-2.5 pl-9 pr-24 text-sm outline-none transition placeholder:text-white/30 focus:border-brand-400/50"
          />
          <AnimatePresence>
            {found !== null && (
              <motion.span
                initial={{ opacity: 0, x: 6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md bg-brand-500/20 px-2 py-0.5 text-xs text-brand-100"
              >
                Shard {found}
              </motion.span>
            )}
          </AnimatePresence>
        </label>
      </div>

      {/* Estado general */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-10 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5"
      >
        <div className="flex items-center justify-between gap-4">
          <p className="flex items-center gap-2 font-display text-lg font-semibold">
            {error && !data ? (
              <>
                <ShieldAlert className="h-5 w-5 text-rose-300" /> Status is unavailable right now
              </>
            ) : !data ? (
              "Checking status…"
            ) : incident ? (
              <>
                <TriangleAlert className="h-5 w-5 text-amber-300" /> lowest is partially degraded
              </>
            ) : (
              "lowest is fully operational"
            )}
          </p>
          <p className="shrink-0 text-xs text-white/35">{updated ? `Updated ${ago(updated)}` : ""}</p>
        </div>
        <div className="mt-4 flex gap-[3px]" onMouseLeave={() => setHover(null)}>
          {(shards.length ? shards : Array.from({ length: 16 }, (_, id) => ({ id, online: true }) as ShardInfo)).map((s, i) => (
            <div
              key={s.id}
              className="relative flex-1 py-1.5"
              onMouseEnter={() => data && setHover(s.id)}
              onClick={() => data && setHover(v => (v === s.id ? null : s.id))}
            >
              <motion.div
                initial={{ scaleY: 0 }}
                animate={{ scaleY: hover === s.id ? 1.6 : 1 }}
                transition={{ delay: hover === null ? i * 0.02 : 0, type: "spring", stiffness: 500, damping: 30 }}
                className={cn(
                  "h-2 rounded-full transition-colors",
                  !data ? "animate-pulse bg-white/10" : s.online ? "bg-emerald-400/85 hover:bg-emerald-300" : "bg-rose-500",
                  found === s.id && "ring-2 ring-brand-200",
                )}
              />
              <AnimatePresence>
                {hover === s.id && data && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.97 }}
                    transition={{ duration: 0.16 }}
                    className={cn(
                      "pointer-events-none absolute bottom-full z-20 mb-2 whitespace-nowrap rounded-xl border border-white/10 bg-[#141119]/95 px-3 py-2 text-xs shadow-xl backdrop-blur",
                      i < 3 ? "left-0" : i > shards.length - 4 ? "right-0" : "left-1/2 -translate-x-1/2",
                    )}
                  >
                    <p className="font-semibold text-white">Shard {s.id}</p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-white/55">
                      <span className={cn("h-1.5 w-1.5 rounded-full", s.online ? "bg-emerald-400" : "bg-rose-500")} />
                      {s.online ? `${s.latency ?? "-"}ms` : "offline"}
                      {typeof s.servers === "number" && <span>· {s.servers} servers</span>}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
        {shards.length > 0 && (
          <div className="mt-2 flex justify-between text-[11px] text-white/30">
            <span>Shard {shards[0].id}</span>
            <span>Shard {shards[shards.length - 1].id}</span>
          </div>
        )}
      </motion.div>

      {/* Números */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={Server} label="Servers" value={data ? <Counter value={data.servers} /> : "—"} sub={`across ${data?.totalShards ?? "—"} shards`} delay={0.05} />
        <Stat icon={Users} label="Members" value={data ? compact(data.users) : "—"} sub="across all servers" delay={0.1} />
        <Stat
          icon={Activity}
          label="Shards online"
          value={
            data ? (
              <>
                {data.shardsOnline} <span className="text-base text-white/35">/ {data.totalShards}</span>
              </>
            ) : (
              "—"
            )
          }
          sub={data && data.lastRestart > 1e12 ? `last restart ${ago(data.lastRestart)}` : "—"}
          delay={0.15}
        />
        <Stat icon={Gauge} label="Latency" value={data ? `${data.latency}ms` : "—"} sub={data ? `${data.fastest}ms fastest, ${data.slowest}ms slowest` : "—"} delay={0.2} />
      </div>

      <Announcements />

      {/* Bases de datos */}
      {(data?.databases?.flat().length ?? 0) > 0 && (
        <section className="mt-12">
          <h2 className="text-sm font-semibold text-white/80">Databases</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {data!.databases!.flat().map(db => (
              <div key={db.name} className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3">
                <span className={cn("grid h-9 w-9 place-items-center rounded-lg", db.online ? "bg-brand-500/15 text-brand-200" : "bg-red-500/15 text-red-300")}>
                  <Database className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{db.name === "Primary" ? "Main database" : "Second database"}</p>
                  <p className="truncate text-[11.5px] text-white/40">
                    {db.name === "Primary" ? "Server settings" : "History, levels, tickets, warns and more"}
                  </p>
                </div>
                <div className="text-right">
                  <p className={cn("text-xs font-medium", db.online ? "text-emerald-300" : "text-red-300")}>{db.online ? "Operational" : "Offline"}</p>
                  <p className="text-[11px] text-white/35">{db.online ? `${db.latency}ms` : "—"}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Shards */}
      <section className="mt-12">
        <h2 className="text-sm font-semibold text-white/80">Shards</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {shards.map(s => (
            <ShardCard key={s.id} shard={s} highlight={found === s.id} />
          ))}
          {!data &&
            Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-[68px] animate-pulse rounded-xl border border-white/[0.05] bg-white/[0.02]" />)}
        </div>
      </section>
    </div>
  )
}
