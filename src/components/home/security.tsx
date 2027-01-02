"use client"

import { AtSign, EyeOff, KeyRound, Link2, Lock, Mail, ShieldCheck, UserRound } from "lucide-react"
import { useMessages } from "@/components/site/locale"
import { homeMessages } from "@/lib/i18n/areas/home"
import { BentoCard, CardText } from "@/components/kit/card"
import { SectionHead } from "@/components/kit/headings"
import { cn } from "@/lib/utils"
import { MorePill } from "./more-pill"

function FilterGraph() {
  const m = useMessages(homeMessages)
  const nodes = [
    { label: "security.node.links", icon: Link2, x: 60, y: 38 },
    { label: "security.node.mentions", icon: AtSign, x: 215, y: 22 },
    { label: "security.node.spoilers", icon: EyeOff, x: 18, y: 160 },
    { label: "security.node.invites", icon: Mail, x: 210, y: 164 },
  ] as const
  return (
    <div className="relative mx-auto h-[220px] w-[340px] max-[400px]:left-1/2 max-[400px]:mx-0 max-[400px]:-translate-x-1/2 max-[400px]:scale-[0.86]">
      <svg viewBox="0 0 340 220" className="absolute inset-0 h-full w-full" aria-hidden>
        {["M110 52 H170 V100", "M270 36 V100 H170", "M70 172 H130 V100 H170", "M250 176 V130 H170 V100"].map(d => (
          <path key={d} d={d} fill="none" stroke="rgba(196,181,253,0.35)" strokeDasharray="3 3" />
        ))}
        <circle className="h-flow-a ui-loop" cx="110" cy="52" r="3" fill="#c4b5fd" />
        <circle className="h-flow-b ui-loop" cx="250" cy="176" r="3" fill="#c4b5fd" />
      </svg>
      <div className="absolute left-[148px] top-[78px] grid h-11 w-11 place-items-center rounded-xl border border-brand-300/30 bg-[#241a42] text-brand-100 shadow-[0_0_30px_rgba(124,92,191,0.6)]">
        <Lock className="h-4 w-4" />
      </div>
      {nodes.map(n => (
        <div key={n.label} style={{ left: n.x, top: n.y }} className="absolute flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/10 bg-[#161222] px-2.5 py-1 text-[12px] text-white/75">
          <n.icon className="h-3 w-3 text-brand-300" /> {m(n.label)}
        </div>
      ))}
    </div>
  )
}

function Shield() {
  return (
    <div className="relative grid h-[220px] place-items-center">
      <div className="absolute h-64 w-64 rounded-full bg-[radial-gradient(closest-side,rgba(124,92,191,0.35),transparent)]" />
      <span className="absolute h-44 w-44 rounded-full border border-dashed border-white/10" />
      <div className="h-float ui-loop relative grid h-32 w-28 place-items-center bg-gradient-to-b from-brand-300 to-brand-700 [clip-path:path('M56_0L112_18V64C112_98_84_118_56_128C28_118_0_98_0_64V18Z')]">
        <KeyRound className="h-10 w-10 -rotate-45 text-[#1a1428]" />
        <div className="h-sweep ui-loop absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-transparent via-white/40 to-transparent" />
      </div>
    </div>
  )
}

function Radar() {
  const dots = [
    { x: "30%", y: "32%" },
    { x: "64%", y: "22%" },
    { x: "42%", y: "62%", bad: true },
    { x: "72%", y: "60%" },
  ]
  return (
    <div className="relative mx-auto my-3 h-[200px] w-[200px]">
      {[1, 0.72, 0.44].map(s => (
        <span key={s} className="absolute inset-0 m-auto rounded-full border border-brand-300/15" style={{ width: `${s * 100}%`, height: `${s * 100}%` }} />
      ))}
      <span className="absolute inset-x-0 top-1/2 h-px bg-brand-300/10" />
      <span className="absolute inset-y-0 left-1/2 w-px bg-brand-300/10" />
      <span className="h-spin ui-loop absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,rgba(155,127,224,0.4),transparent_24%)]" />
      {dots.map((d, i) => (
        <span
          key={i}
          className={cn("h-blip ui-loop absolute rounded-full", d.bad ? "h-2.5 w-2.5 bg-rose-500 shadow-[0_0_12px_#f43f5e]" : "h-2 w-2 bg-brand-100")}
          style={{ left: d.x, top: d.y, animationDelay: `${i * 0.9}s` }}
        />
      ))}
    </div>
  )
}

function Person({ className }: { className?: string }) {
  return (
    <span className={cn("grid shrink-0 place-items-center rounded-xl bg-white/[0.04] ring-1 ring-inset ring-white/10", className)}>
      <UserRound className="h-7 w-7 text-white/25" />
    </span>
  )
}

function RaidScan() {
  return (
    <div className="relative flex h-[200px] items-center justify-center gap-3 sm:gap-5">
      <Person className="h-20 w-16 opacity-50" />
      <Person className="h-24 w-20" />
      <div className="relative">
        <span className="absolute -inset-3 rounded-2xl border border-dashed border-brand-300/30" />
        <div className="relative grid h-28 w-24 place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-brand-200 to-brand-600 shadow-[0_10px_40px_-10px_rgba(124,92,191,0.9)]">
          <UserRound className="h-10 w-10 text-[#1a1428]" />
          <div className="h-scan ui-loop absolute inset-x-0 top-[11px] h-[2px] bg-white shadow-[0_0_12px_white]" />
        </div>
      </div>
      <Person className="h-24 w-20" />
      <Person className="h-20 w-16 opacity-50" />
    </div>
  )
}

export function SecuritySection({ more }: { more: string }) {
  const m = useMessages(homeMessages)
  return (
    <>
      <SectionHead icon={<ShieldCheck className="h-6 w-6" />} title={m("security.title")} subtitle={m("security.subtitle")} />
      <div className="mx-auto mt-14 grid max-w-[1100px] gap-5 px-4 md:grid-cols-5">
        <BentoCard className="md:col-span-3" cardClassName="flex flex-col justify-between">
          <CardText title={m("security.filters.title")} text={m("security.filters.text")} />
          <div className="pb-4"><FilterGraph /></div>
        </BentoCard>
        <BentoCard className="md:col-span-2" cardClassName="flex flex-col justify-between" delay={0.1}>
          <Shield />
          <CardText title={m("security.perms.title")} text={m("security.perms.text")} />
        </BentoCard>
        <BentoCard className="md:col-span-2" cardClassName="flex flex-col justify-between">
          <Radar />
          <CardText title={m("security.nuke.title")} text={m("security.nuke.text")} />
        </BentoCard>
        <BentoCard className="md:col-span-3" cardClassName="flex flex-col justify-between" delay={0.1}>
          <CardText title={m("security.raid.title")} text={m("security.raid.text")} />
          <div className="pb-6"><RaidScan /></div>
        </BentoCard>
      </div>
      <MorePill count={more} href="/commands?category=moderation" />
    </>
  )
}
