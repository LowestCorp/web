"use client"

import { useEffect, useMemo, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Activity, Gauge, Info, Server, ShieldAlert, SignalHigh, TriangleAlert, Users } from "lucide-react"
import { cn } from "@/lib/utils"
import { compact, ShardInfo, useStatus } from "@/lib/api/live"
import { Counter } from "@/components/home/counter"
import { useMessages, useT } from "@/components/site/locale"
import { statusMessages } from "@/lib/i18n/areas/status"

function ago(ms: number, msg: ReturnType<typeof useMessages<keyof typeof statusMessages.en>>) {
  const s = Math.max(0, Math.round((Date.now() - ms) / 1000))
  if (s < 60) return msg("status.ago.seconds", { n: s })
  const m = Math.round(s / 60)
  if (m < 60) return msg(m === 1 ? "status.ago.minute" : "status.ago.minutes", { n: m })
  const h = Math.round(m / 60)
  if (h < 48) return msg(h === 1 ? "status.ago.hour" : "status.ago.hours", { n: h })
  return msg("status.ago.days", { n: Math.round(h / 24) })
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
      className="relative overflow-hidden rounded-[20px] border border-white/[0.07] bg-[radial-gradient(90%_90%_at_95%_0%,rgba(155,127,224,0.13),transparent_70%)] bg-white/[0.02] p-5"
    >
      <div className="flex items-start gap-3">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-white/[0.05] text-brand-200">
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
  const t = useMessages(statusMessages)
  return (
    <motion.div
      layout
      id={`shard-${shard.id}`}
      className={cn(
        "scroll-mt-32 rounded-2xl border bg-white/[0.02] px-4 py-4 transition-colors",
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
          <SignalHigh className="h-3.5 w-3.5" /> {shard.online ? `${shard.latency}ms` : t("status.offline")}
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

export default function StatusPage() {
  const { data, error, updated } = useStatus()
  const t = useT()
  const tr = useMessages(statusMessages)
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
    <div className="mx-auto max-w-6xl px-5 pb-16 pt-12 md:pt-20">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-brand-200">
            <Activity className="h-5 w-5" />
          </span>
          <h1 className="mt-5 font-display text-4xl font-semibold tracking-tight">{t("nav.status")}</h1>
          <p className="mt-2 text-sm text-white/50">{tr("status.lead")}</p>
        </div>
        <label className="relative block w-full md:w-[400px]">
          <span aria-hidden className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-mono text-[12px] font-semibold text-white/35">ID</span>
          <input
            value={guildId}
            onChange={e => setGuildId(e.target.value.replace(/\D/g, ""))}
            placeholder={tr("status.placeholder")}
            aria-label={t("status.serverId")}
            inputMode="numeric"
            className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03] h-[46px] pl-11 pr-28 text-sm outline-none transition placeholder:text-white/30 focus:border-brand-400/50"
          />
          <span title={t("status.serverIdHelp")} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/35 hover:text-white">
            <Info className="h-4 w-4" />
          </span>
          <AnimatePresence>
            {found !== null && (
              <motion.span
                initial={{ opacity: 0, x: 6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="absolute right-10 top-1/2 -translate-y-1/2 rounded-md bg-brand-500/20 px-2 py-0.5 text-xs text-brand-100"
              >
                Shard {found}
              </motion.span>
            )}
          </AnimatePresence>
        </label>
      </div>

      <div className="mt-8 h-px bg-white/[0.07]" />

      {/* Estado general */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-8 rounded-[20px] border border-white/[0.07] bg-white/[0.025] p-6"
      >
        <div className="flex items-center justify-between gap-4">
          <p className="flex items-center gap-2 font-display text-lg font-semibold md:text-[22px]">
            {error && !data ? (
              <>
                <ShieldAlert className="h-5 w-5 text-rose-300" /> {tr("status.unavailable")}
              </>
            ) : !data ? (
              tr("status.checking")
            ) : incident ? (
              <>
                <TriangleAlert className="h-5 w-5 text-amber-300" /> {t("status.partial")}
              </>
            ) : (
              t("status.ok")
            )}
          </p>
          <p className="shrink-0 text-xs text-white/35">{updated ? tr("status.updated", { time: ago(updated, tr) }) : ""}</p>
        </div>
        <div className="mt-3 flex gap-0.5" onMouseLeave={() => setHover(null)}>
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
                  "h-2.5 rounded-[2px] transition-colors",
                  i === 0 && "rounded-l-full",
                  i === (shards.length || 16) - 1 && "rounded-r-full",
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
                      {s.online ? `${s.latency ?? "-"}ms` : tr("status.offline")}
                      {typeof s.servers === "number" && <span>· {tr("status.shardServers", { n: s.servers })}</span>}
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
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={Server} label={tr("status.servers")} value={data ? <Counter value={data.servers} /> : "—"} sub={tr("status.acrossShards", { n: data?.totalShards ?? "—" })} delay={0.05} />
        <Stat icon={Users} label={tr("status.members")} value={data ? compact(data.users) : "—"} sub={tr("status.acrossServers")} delay={0.1} />
        <Stat
          icon={Activity}
          label={tr("status.shardsOnline")}
          value={
            data ? (
              <>
                {data.shardsOnline} <span className="text-base text-white/35">/ {data.totalShards}</span>
              </>
            ) : (
              "—"
            )
          }
          sub={data && data.lastRestart > 1e12 ? tr("status.lastRestart", { time: ago(data.lastRestart, tr) }) : "—"}
          delay={0.15}
        />
        <Stat icon={Gauge} label={tr("status.latency")} value={data ? `${data.latency}ms` : "—"} sub={data ? tr("status.speed", { fastest: data.fastest, slowest: data.slowest }) : "—"} delay={0.2} />
      </div>

      {/* Shards */}
      <section className="mt-12">
        <h2 className="font-display text-lg font-semibold">Shards</h2>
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
