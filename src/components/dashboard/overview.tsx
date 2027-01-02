"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { motion } from "framer-motion"
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { cn } from "@/lib/utils"
import { useLocale, useMessages } from "@/components/site/locale"
import { dashMessages } from "@/lib/i18n/areas/dashboard-core"
import type { Guild, Identity } from "./account"
import { loadActivity } from "@/lib/dashboard/activity"
import { panel, skeleton } from "@/components/dashboard/styles"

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

const RANGES: Range[] = ["day", "week", "month", "year"]

const formats = { en: new Intl.NumberFormat("en-US"), es: new Intl.NumberFormat("es-419") }
const useNumber = () => formats[useLocale() === "es" ? "es" : "en"]
const dateLocale = (locale: string) => (locale === "es" ? "es-419" : "en-US")
const ACCENT = "#c4b5fd"

function formatLabel(label: string, range: Range, locale: string) {
  if (range === "day") return label
  const d = new Date(`${label}T00:00:00Z`)
  return d.toLocaleDateString(dateLocale(locale), { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })
}

function Delta({ now, before, range }: { now: number; before: number; range: Range }) {
  const t = useMessages(dashMessages)
  const nf = useNumber()
  const diff = now - before
  const pct = before ? (diff / before) * 100 : null
  const up = diff >= 0
  return (
    <p className="mt-1 text-[11px] text-white/40">
      <span className={up ? "text-emerald-400" : "text-rose-400"}>
        {up ? "+" : ""}{nf.format(diff)}
        {pct !== null && <> ({up ? "↑" : "↓"}{Math.abs(pct).toFixed(2)}%)</>}
      </span>{" "}
      {t(`ov.from.${range}`)}
    </p>
  )
}

function ChartTooltip({ active, payload, label, range }: { active?: boolean; payload?: { value: number; dataKey: string }[]; label?: string; range: Range }) {
  const t = useMessages(dashMessages)
  const locale = useLocale()
  const nf = useNumber()
  if (!active || !payload?.length || !label) return null
  return (
    <div className="rounded-2xl border border-line-strong bg-[#14111d] px-3 py-2 text-xs shadow-xl">
      <p className="mb-1 text-white/50">{formatLabel(label, range, locale)}</p>
      {payload.map(p => (
        <p key={p.dataKey} className="flex items-center gap-2">
          <span className={cn("h-2 w-2 rounded-full border", p.dataKey === "messages" ? "border-brand-200" : "border-dashed border-white/60")} />
          <b className="font-semibold">{nf.format(p.value)}</b>
          <span className="capitalize text-white/50">{t(p.dataKey === "messages" ? "ov.series.messages" : "ov.series.reactions")}</span>
        </p>
      ))}
    </div>
  )
}

function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn(panel, "min-w-0 overflow-hidden", className)}>{children}</div>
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
  const t = useMessages(dashMessages)
  const nf = useNumber()
  return (
    <Card className="p-5">
      <h3 className="text-sm font-medium">{title}</h3>
      <p className="mt-0.5 text-xs text-white/40">{subtitle}</p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[460px] text-sm">
          <thead>
            <tr className="text-left text-xs text-white/45">
              <th className="px-3 pb-2 font-normal">{t("ov.channel")}</th>
              <th className="px-3 pb-2 font-normal">{unit}</th>
              <th className="px-3 pb-2 font-normal">{t("ov.share")}</th>
              <th className="px-3 pb-2 font-normal">{t("ov.change")}</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr><td colSpan={4} className="px-3 py-8 text-center text-xs text-white/40">{t("ov.noData")}</td></tr>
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
  return <div className={cn(skeleton, className)} />
}

export function Overview({ guild, user, initialRange }: { initialRange?: string; guild: Guild; user: Identity }) {
  const t = useMessages(dashMessages)
  const locale = useLocale()
  const nf = useNumber()
  const [range, setRange] = useState<Range>(() => RANGES.find(r => r === initialRange) ?? "week")
  const [data, setData] = useState<Report | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    setFailed(false)
    loadActivity<Report>(guild.id, range)
      .then(d => !cancelled && setData(d))
      .catch(() => !cancelled && setFailed(true))
    return () => { cancelled = true }
  }, [guild.id, range])

  const ready = data?.range === range
  const series = data?.series ?? []
  const engagement = (v: Totals) => v.messages + v.reactions

  const stats: { key: keyof Totals; label: string; suffix?: string }[] = [
    { key: "messages", label: t("ov.totalMessages") },
    { key: "reactions", label: t("ov.totalReactions") },
    { key: "voiceHours", label: t("ov.totalVoice"), suffix: t("ov.hours") },
    { key: "communicators", label: t("ov.totalCommunicators") },
  ]

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="ui-title flex items-center gap-2 font-display text-xl font-semibold md:text-2xl">
            {user.avatar && <Image alt="" width={22} height={22} className="rounded-full" src={`https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=64`} />}
            {t("ov.hello", { name: user.global_name || user.username })}
          </p>
          <p className="mt-1 text-sm text-white/50">{t("ov.intro")} <b className="font-medium text-white">{guild.name}</b></p>
        </div>
        <div className="flex rounded-full border border-line bg-white/[.03] p-1 text-xs">
          {RANGES.map(r => (
            <button key={r} aria-pressed={range === r} onClick={() => setRange(r)} className={cn("relative rounded-full px-3 py-1.5 transition-colors", range === r ? "text-white" : "text-white/50 hover:text-white")}>
              {range === r && <motion.span layoutId="range-pill" className="absolute inset-0 rounded-full bg-brand-500/35" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
              <span className="relative">{t(`ov.range.${r}`)}</span>
            </button>
          ))}
        </div>
      </div>

      {failed && !ready && <p className="mt-8 rounded-xl bg-rose-400/10 p-4 text-sm text-rose-200">{t("ov.failed")}</p>}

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
                <p className="text-xs text-white/60">{t("ov.engagement")}</p>
                <p className="mt-1 text-3xl font-semibold tabular-nums">{nf.format(engagement(data.totals))}</p>
                <Delta now={engagement(data.totals)} before={engagement(data.previous)} range={range} />
              </div>
              <div className="space-y-1 text-xs text-white/70">
                <p className="flex items-center gap-2"><span className="h-2 w-2 rounded-full border border-brand-200" />{t("ov.messages")}</p>
                <p className="flex items-center gap-2"><span className="h-2 w-2 rounded-full border border-dashed border-white/60" />{t("ov.reactions")}</p>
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
                    tickFormatter={l => formatLabel(l, range, locale)}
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
                  <Delta now={data.totals[key]} before={data.previous[key]} range={range} />
                </div>
                <div className="mt-2 h-[60px]">
                  {range === "day" && (key === "communicators" || key === "voiceHours") ? <p className="px-5 pt-4 text-xs text-white/40">{t("ov.noHourly")}</p> : (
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
            <ChannelTable title={t("ov.topMessages")} subtitle={t("ov.topMessagesHint")} unit={t("ov.messages")} rows={data.channels.messages} />
            <ChannelTable title={t("ov.topReactions")} subtitle={t("ov.topReactionsHint")} unit={t("ov.reactions")} rows={data.channels.reactions} />
          </div>
        </motion.div>
      )}
    </div>
  )
}
