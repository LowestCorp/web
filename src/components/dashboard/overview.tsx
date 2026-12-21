"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { motion } from "framer-motion"
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { cn } from "@/lib/utils"
import type { Guild, Identity } from "./account"

type Range = "day" | "week" | "month" | "year"
type Totals = { messages: number; reactions: number; voiceHours: number; communicators: number }
type Point = Totals & { label: string }
type ChannelRow = { id: string; name: string; count: number; share: number; previous: number }
type Report = {
  range: Range
  series: Point[]
  totals: Totals
  previous: Totals
  channels: { messages: ChannelRow[]; reactions: ChannelRow[] }
}

const RANGES: { id: Range; label: string; period: string }[] = [
  { id: "day", label: "Day", period: "yesterday" },
  { id: "week", label: "Week", period: "last week" },
  { id: "month", label: "Month", period: "last month" },
  { id: "year", label: "Year", period: "last year" },
]

const nf = new Intl.NumberFormat("en-US")
const ACCENT = "#c4b5fd"

function formatLabel(label: string, range: Range) {
  if (range === "day") return label
  const d = new Date(`${label}T00:00:00Z`)
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })
}

function Delta({ now, before, period }: { now: number; before: number; period: string }) {
  const diff = now - before
  const pct = before ? (diff / before) * 100 : null
  const up = diff >= 0
  return (
    <p className="mt-1 text-[11px] text-white/40">
      <span className={up ? "text-emerald-400" : "text-rose-400"}>
        {up ? "+" : ""}{nf.format(diff)}
        {pct !== null && <> ({up ? "↑" : "↓"}{Math.abs(pct).toFixed(2)}%)</>}
      </span>{" "}
      from {period}
    </p>
  )
}

function ChartTooltip({ active, payload, label, range }: { active?: boolean; payload?: { value: number; dataKey: string }[]; label?: string; range: Range }) {
  if (!active || !payload?.length || !label) return null
  return (
    <div className="rounded-lg border border-white/10 bg-[#151418]/95 px-3 py-2 text-xs shadow-xl backdrop-blur">
      <p className="mb-1 text-white/50">{formatLabel(label, range)}</p>
      {payload.map(p => (
        <p key={p.dataKey} className="flex items-center gap-2">
          <span className={cn("h-2 w-2 rounded-full border", p.dataKey === "messages" ? "border-brand-200" : "border-dashed border-white/60")} />
          <b className="font-semibold">{nf.format(p.value)}</b>
          <span className="capitalize text-white/50">{p.dataKey}</span>
        </p>
      ))}
    </div>
  )
}

function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("overflow-hidden rounded-2xl border border-white/[.06] bg-[#111014]", className)}>{children}</div>
}

function Ring({ value }: { value: number }) {
  const r = 8
  const c = 2 * Math.PI * r
  return (
    <svg viewBox="0 0 20 20" className="h-5 w-5 -rotate-90">
      <circle cx="10" cy="10" r={r} fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="2.2" />
      <circle cx="10" cy="10" r={r} fill="none" stroke={ACCENT} strokeWidth="2.2" strokeLinecap="round" strokeDasharray={`${c * value} ${c}`} />
    </svg>
  )
}

function ChannelTable({ title, subtitle, unit, rows }: { title: string; subtitle: string; unit: string; rows: ChannelRow[] }) {
  return (
    <Card className="p-5">
      <h3 className="text-sm font-medium">{title}</h3>
      <p className="mt-0.5 text-xs text-white/40">{subtitle}</p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[460px] text-sm">
          <thead>
            <tr className="text-left text-xs text-white/45">
              <th className="px-3 pb-2 font-normal">Channel</th>
              <th className="px-3 pb-2 font-normal">{unit}</th>
              <th className="px-3 pb-2 font-normal">% of Activity</th>
              <th className="px-3 pb-2 font-normal">Change</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr><td colSpan={4} className="px-3 py-8 text-center text-xs text-white/40">No data yet</td></tr>
            )}
            {rows.map((row, i) => {
              const diff = row.count - row.previous
              const pct = row.previous ? (diff / row.previous) * 100 : null
              return (
                <motion.tr
                  key={row.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="border-t border-white/[.05]"
                >
                  <td className="px-3 py-3">
                    <span className="inline-flex max-w-[200px] items-center gap-1 truncate rounded-md bg-brand-500/20 px-2 py-0.5 text-[13px] text-brand-100">
                      # {row.name}
                    </span>
                  </td>
                  <td className="px-3 py-3 tabular-nums">{nf.format(row.count)}</td>
                  <td className="px-3 py-3">
                    <span className="flex items-center gap-2 tabular-nums text-white/80"><Ring value={row.share} />{(row.share * 100).toFixed(2)}%</span>
                  </td>
                  <td className={cn("px-3 py-3 text-xs tabular-nums", diff >= 0 ? "text-emerald-400" : "text-rose-400")}>
                    {diff >= 0 ? "+" : ""}{nf.format(diff)}{pct !== null && ` (${diff >= 0 ? "↑" : "↓"}${Math.abs(pct).toFixed(2)}%)`}
                  </td>
                </motion.tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-2xl bg-white/[.04]", className)} />
}

export function Overview({ guild, user, initialRange }: { initialRange?: string; guild: Guild; user: Identity }) {
  const [range, setRange] = useState<Range>(() => RANGES.find(r => r.id === initialRange)?.id ?? "week")
  const [data, setData] = useState<Report | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    setFailed(false)
    fetch(`/dashboard/${guild.id}/activity?range=${range}`, { cache: "no-store" })
      .then(r => (r.ok ? r.json() : Promise.reject(r.status)))
      .then(d => !cancelled && setData(d))
      .catch(() => !cancelled && setFailed(true))
    return () => { cancelled = true }
  }, [guild.id, range])

  const period = RANGES.find(r => r.id === range)!.period
  const ready = data?.range === range
  const series = data?.series ?? []
  const engagement = (t: Totals) => t.messages + t.reactions

  const stats: { key: keyof Totals; label: string; suffix?: string }[] = [
    { key: "messages", label: "Total Messages" },
    { key: "reactions", label: "Total Reactions" },
    { key: "voiceHours", label: "Total Voice Activity", suffix: " hours" },
    { key: "communicators", label: "Total Communicators" },
  ]

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-lg font-semibold">
            {user.avatar && <Image alt="" width={22} height={22} className="rounded-full" src={`https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=64`} />}
            Hello {user.global_name || user.username},
          </p>
          <p className="mt-1 text-sm text-white/50">Here&apos;s a quick overview of the engagement in <b className="font-medium text-white">{guild.name}</b></p>
        </div>
        <div className="flex rounded-lg border border-white/[.06] bg-[#111014] p-1 text-xs">
          {RANGES.map(r => (
            <button key={r.id} aria-pressed={range === r.id} onClick={() => setRange(r.id)} className={cn("relative rounded-md px-3 py-1.5 transition-colors", range === r.id ? "text-white" : "text-white/50 hover:text-white")}>
              {range === r.id && <motion.span layoutId="range-pill" className="absolute inset-0 rounded-md bg-brand-500/35" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
              <span className="relative">{r.label}</span>
            </button>
          ))}
        </div>
      </div>

      {failed && !ready && <p className="mt-8 rounded-xl bg-rose-400/10 p-4 text-sm text-rose-200">Couldn&apos;t load statistics. Check that lowest is online and try again.</p>}

      {!ready && !failed ? (
        <div className="mt-8 grid gap-4">
          <Skeleton className="h-[330px]" />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[0, 1, 2, 3].map(i => <Skeleton key={i} className="h-[150px]" />)}</div>
        </div>
      ) : ready && data && (
        <motion.div className="mt-8 grid gap-4" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-white/60">Total Engagement</p>
                <p className="mt-1 text-3xl font-semibold tabular-nums">{nf.format(engagement(data.totals))}</p>
                <Delta now={engagement(data.totals)} before={engagement(data.previous)} period={period} />
              </div>
              <div className="space-y-1 text-xs text-white/70">
                <p className="flex items-center gap-2"><span className="h-2 w-2 rounded-full border border-brand-200" />Messages</p>
                <p className="flex items-center gap-2"><span className="h-2 w-2 rounded-full border border-dashed border-white/60" />Reactions</p>
              </div>
            </div>
            <div className="mt-4 h-[230px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={series} margin={{ top: 10, right: 4, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="msgFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={ACCENT} stopOpacity={0.18} />
                      <stop offset="100%" stopColor={ACCENT} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    interval="preserveStartEnd"
                    ticks={series.length ? [series[0].label, series[series.length - 1].label] : []}
                    tickFormatter={l => formatLabel(l, range)}
                    tick={{ fill: "rgba(255,255,255,.45)", fontSize: 11 }}
                  />
                  <YAxis tickLine={false} axisLine={false} width={44} allowDecimals={false} tick={{ fill: "rgba(255,255,255,.4)", fontSize: 11 }} />
                  <Tooltip content={<ChartTooltip range={range} />} cursor={{ stroke: "rgba(255,255,255,.18)", strokeDasharray: "3 3" }} />
                  <Area type="monotone" dataKey="messages" stroke={ACCENT} strokeWidth={1.6} fill="url(#msgFill)" activeDot={{ r: 3.5, fill: "#fff" }} animationDuration={700} />
                  <Area type="monotone" dataKey="reactions" stroke="rgba(255,255,255,.5)" strokeWidth={1.3} strokeDasharray="4 4" fill="transparent" activeDot={{ r: 3.5, fill: "#fff" }} animationDuration={700} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map(({ key, label, suffix }) => (
              <Card key={key}>
                <div className="px-5 pt-5">
                  <p className="text-xs text-white/60">{label}</p>
                  <p className="mt-1 text-2xl font-semibold tabular-nums">{nf.format(data.totals[key])}{suffix && <span className="text-lg">{suffix}</span>}</p>
                  <Delta now={data.totals[key]} before={data.previous[key]} period={period} />
                </div>
                <div className="mt-2 h-[60px]">
                  {range === "day" && (key === "communicators" || key === "voiceHours") ? <p className="px-5 pt-4 text-xs text-white/40">Hourly breakdown unavailable</p> : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={series} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id={`spark-${key}`} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#fff" stopOpacity={0.08} />
                          <stop offset="100%" stopColor="#fff" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <Area type="monotone" dataKey={key} stroke={ACCENT} strokeWidth={1.2} fill={`url(#spark-${key})`} isAnimationActive={false} />
                    </AreaChart>
                  </ResponsiveContainer>)}
                </div>
              </Card>
            ))}
          </div>

          <div className="grid gap-4 xl:grid-cols-2">
            <ChannelTable title="Top Message Channels" subtitle="The top active channels by messages." unit="Messages" rows={data.channels.messages} />
            <ChannelTable title="Top Reaction Channels" subtitle="The top active channels by reactions." unit="Reactions" rows={data.channels.reactions} />
          </div>
        </motion.div>
      )}
    </div>
  )
}
