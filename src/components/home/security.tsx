"use client"

import { useRef } from "react"
import { AtSign, Ban, Check, EyeOff, KeyRound, Link2, Lock, Mail, ShieldCheck, UserRound } from "lucide-react"
import { useMessages } from "@/components/site/locale"
import { homeMessages } from "@/lib/i18n/areas/home"
import { BentoCard, CardText } from "@/components/kit/card"
import { SectionHead } from "@/components/kit/headings"
import { cn } from "@/lib/utils"
import { MorePill } from "./more-pill"
import { useStory } from "./story"

function FilterGraph() {
  const m = useMessages(homeMessages)
  const nodes = [
    { label: "security.node.links", icon: Link2, x: 60, y: 38 },
    { label: "security.node.mentions", icon: AtSign, x: 215, y: 22 },
    { label: "security.node.spoilers", icon: EyeOff, x: 18, y: 160 },
    { label: "security.node.invites", icon: Mail, x: 210, y: 164 },
  ] as const
  const ref = useRef<HTMLDivElement>(null)
  const hit = useStory(ref, nodes.length, 1500)
  return (
    <div ref={ref} className="relative mx-auto h-[220px] w-[340px] max-[400px]:left-1/2 max-[400px]:mx-0 max-[400px]:-translate-x-1/2 max-[400px]:scale-[0.86]">
      <svg viewBox="0 0 340 220" className="absolute inset-0 h-full w-full" aria-hidden>
        {["M110 52 H170 V100", "M270 36 V100 H170", "M70 172 H130 V100 H170", "M250 176 V130 H170 V100"].map(d => (
          <path key={d} d={d} fill="none" stroke="rgba(196,181,253,0.35)" strokeDasharray="3 3" />
        ))}
        {["M110 52 H170 V100", "M270 36 V100 H170", "M70 172 H130 V100 H170", "M250 176 V130 H170 V100"].map((d, i) => (
          <path key={d} d={d} pathLength={100} fill="none" stroke={i === hit ? "#fb7185" : "#c4b5fd"} strokeWidth="2" strokeLinecap="round" strokeDasharray="8 92" className="h-dash ui-loop" style={{ animationDelay: `${i * -0.6}s` }} />
        ))}
      </svg>
      <div className="absolute left-[148px] top-[78px] grid h-11 w-11 place-items-center rounded-xl border border-brand-300/30 bg-[#241a42] text-brand-100 shadow-[0_0_30px_rgba(124,92,191,0.6)]">
        <Lock className="h-4 w-4" />
      </div>
      {nodes.map((n, i) => (
        <div key={n.label} style={{ left: n.x, top: n.y }} className={cn("absolute flex items-center gap-1.5 whitespace-nowrap rounded-full border bg-[#161222] px-2.5 py-1 text-[12px] transition-[transform,color,border-color] duration-300", i === hit ? "scale-110 border-rose-400/60 text-white" : "border-white/10 text-white/75")}>
          <n.icon className={cn("h-3 w-3", i === hit ? "text-rose-300" : "text-brand-300")} /> {m(n.label)}
          {i === hit && (
            <span className="h-pop ui-loop absolute -top-5 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-md bg-rose-500/90 px-1.5 py-px text-[10px] font-bold text-white">
              <Ban className="h-2.5 w-2.5" /> {m("security.blocked")}
            </span>
          )}
        </div>
      ))}
    </div>
  )
}

function Shield() {
  const m = useMessages(homeMessages)
  const ref = useRef<HTMLDivElement>(null)
  const granted = useStory(ref, 5, 1100)
  const perms = [
    { name: ",ban", at: "left-[5%] top-9" },
    { name: ",kick", at: "right-[5%] top-14" },
    { name: ",purge", at: "left-[8%] bottom-14" },
    { name: ",mute", at: "right-[7%] bottom-10" },
  ]
  return (
    <div ref={ref} className="relative grid h-[250px] place-items-center">
      {perms.map((p, i) => (
        <span key={p.name} className={cn("h-float ui-loop absolute z-10", p.at)} style={{ animationDelay: `${i * -1.4}s` }}>
          <span className={cn("flex items-center gap-1.5 rounded-lg border px-2 py-1 font-mono text-[12px] transition-[transform,opacity,border-color] duration-500", i < granted ? "border-emerald-400/40 bg-[#10211c] text-white" : "scale-90 border-white/10 bg-[#161222] text-white/40 opacity-60")}>
            <Check className={cn("h-3 w-3 text-emerald-300 transition-[opacity,transform] duration-500", i >= granted && "scale-0 opacity-0")} /> {p.name}
          </span>
        </span>
      ))}
      <span className="absolute bottom-0 text-[11.5px] font-semibold text-white/45">{m("security.perms.none")}</span>
      <div className="absolute h-64 w-64 rounded-full bg-[radial-gradient(closest-side,rgba(124,92,191,0.35),transparent)]" />
      <span className="h-spin-slow ui-loop absolute h-44 w-44 rounded-full border border-dashed border-brand-300/25" />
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
  const m = useMessages(homeMessages)
  const ref = useRef<HTMLDivElement>(null)
  const step = useStory(ref, 7, 900)
  const bans = Math.min(step, 3)
  const stopped = step >= 4
  return (
    <div ref={ref} className="relative mx-auto mb-3 mt-3 h-[228px] w-full">
    <div className="relative mx-auto h-[200px] w-[200px]">
      {[1, 0.72, 0.44].map(s => (
        <span key={s} className="absolute inset-0 m-auto rounded-full border border-brand-300/15" style={{ width: `${s * 100}%`, height: `${s * 100}%` }} />
      ))}
      <span className="absolute inset-x-0 top-1/2 h-px bg-brand-300/10" />
      <span className="absolute inset-y-0 left-1/2 w-px bg-brand-300/10" />
      <span className="h-spin ui-loop absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,rgba(155,127,224,0.4),transparent_24%)]" />
      {dots.map((d, i) => (
        <span
          key={i}
          className={cn("h-blip ui-loop absolute rounded-full", d.bad ? (stopped ? "h-2.5 w-2.5 bg-emerald-400 shadow-[0_0_12px_#34d399]" : "h-2.5 w-2.5 bg-rose-500 shadow-[0_0_12px_#f43f5e]") : "h-2 w-2 bg-brand-100")}
          style={{ left: d.x, top: d.y, animationDelay: `${i * 0.9}s` }}
        />
      ))}
      {bans > 0 && !stopped && <span key={bans} className="h-ping ui-loop absolute left-[42%] top-[62%] -ml-2 -mt-2 h-7 w-7 rounded-full border-2 border-rose-400" />}
    </div>
      <span className={cn("absolute bottom-0 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border px-3 py-0.5 text-[12px] font-semibold tabular-nums", stopped ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-200" : "border-rose-400/40 bg-rose-500/10 text-rose-200")}>
        {stopped ? m("security.nuke.stopped") : m("security.nuke.count", { n: bans })}
      </span>
    </div>
  )
}

const BAD = [false, false, true, false, false, true, false]

function RaidScan() {
  const m = useMessages(homeMessages)
  const ref = useRef<HTMLDivElement>(null)
  const step = useStory(ref, BAD.length, 1600)
  const bad = BAD[step]
  return (
    <div ref={ref} className="relative h-[220px] overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_18%,#000_82%,transparent)]">
      {[-3, -2, -1, 0, 1, 2, 3].map(k => {
        // Each person keeps its key while walking, so the move is animated.
        const id = (((k + step) % BAD.length) + BAD.length) % BAD.length
        const mid = k === 0
        return (
          <span
            key={id}
            className={cn(
              "absolute left-1/2 top-[38px] -ml-12 grid h-28 w-24 place-items-center rounded-xl ring-1 ring-inset",
              Math.abs(k) < 3 && "transition-[transform,opacity] duration-700 ease-out",
              mid ? (bad ? "bg-rose-500/25 ring-rose-400/60" : "bg-brand-500/30 ring-brand-200/50") : "bg-white/[0.04] ring-white/10",
            )}
            style={{ transform: `translateX(${k * 104}px) scale(${mid ? 1 : 0.82})`, opacity: mid ? 1 : Math.abs(k) === 3 ? 0 : 0.55 }}
          >
            <UserRound className={cn("h-10 w-10", mid ? (BAD[id] ? "text-rose-200" : "text-brand-100") : "text-white/25")} />
          </span>
        )
      })}
      <span className="pointer-events-none absolute left-1/2 top-[26px] -ml-[60px] h-[136px] w-[120px] overflow-hidden rounded-2xl border border-dashed border-brand-300/40">
        <span className="h-scan-tall ui-loop absolute inset-x-2 top-2 h-[2px] bg-white shadow-[0_0_12px_white]" />
      </span>
      <span key={step} className={cn("h-pop ui-loop absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border px-3 py-0.5 text-[12px] font-semibold", bad ? "border-rose-400/40 bg-rose-500/10 text-rose-200" : "border-emerald-400/40 bg-emerald-400/10 text-emerald-200")}>
        {m(bad ? "security.raid.bad" : "security.raid.ok")}
      </span>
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
