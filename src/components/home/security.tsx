"use client"

import { motion } from "framer-motion"
import { AtSign, EyeOff, KeyRound, Link2, Lock, Mail, UserRound } from "lucide-react"
import { SectionHeading } from "@/components/site/reveal"
import { Card, CardText, MorePill } from "./bits"

/** Filtros: nodos conectados por líneas que se dibujan. */
function FilterGraph() {
  const nodes = [
    { label: "Links", icon: Link2, x: 70, y: 40 },
    { label: "Mass Mentions", icon: AtSign, x: 230, y: 22 },
    { label: "Spoilers", icon: EyeOff, x: 30, y: 160 },
    { label: "Invites", icon: Mail, x: 210, y: 165 },
  ]
  return (
    <div className="relative mx-auto h-[220px] w-[340px]">
      <svg viewBox="0 0 340 220" className="absolute inset-0 h-full w-full">
        {["M110 52 H170 V100", "M270 36 V100 H170", "M70 172 H130 V100 H170", "M250 176 V130 H170 V100"].map((d, i) => (
          <motion.path
            key={i}
            d={d}
            fill="none"
            stroke="rgba(196,181,253,0.35)"
            strokeWidth="1"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.2, delay: 0.2 + i * 0.2 }}
          />
        ))}
        <motion.circle
          r="3"
          fill="#c4b5fd"
          animate={{ offsetDistance: ["0%", "100%"] }}
          style={{ offsetPath: "path('M110 52 H170 V100')" }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.circle
          r="3"
          fill="#c4b5fd"
          animate={{ offsetDistance: ["0%", "100%"] }}
          style={{ offsetPath: "path('M250 176 V130 H170 V100')" }}
          transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut", delay: 0.8 }}
        />
      </svg>
      <motion.div
        className="absolute left-[150px] top-[80px] grid h-10 w-10 place-items-center rounded-xl border border-brand-300/30 bg-brand-500/20 text-brand-100 shadow-[0_0_30px_rgba(124,92,191,0.6)]"
        animate={{ scale: [1, 1.08, 1] }}
        transition={{ duration: 2.4, repeat: Infinity }}
      >
        <Lock className="h-4 w-4" />
      </motion.div>
      {nodes.map((n, i) => (
        <motion.div
          key={n.label}
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5 + i * 0.15 }}
          style={{ left: n.x, top: n.y }}
          className="absolute flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/10 bg-[#14121b] px-2.5 py-1 text-[12px] text-white/75"
        >
          <n.icon className="h-3 w-3 text-brand-300" /> {n.label}
        </motion.div>
      ))}
    </div>
  )
}

function Shield() {
  return (
    <div className="relative mx-auto grid h-[220px] place-items-center">
      <div className="absolute h-40 w-40 rounded-full bg-brand-500/20 blur-3xl" />
      <svg viewBox="0 0 120 120" className="absolute h-44 w-44 text-white/10">
        <rect x="10" y="10" width="100" height="100" fill="none" stroke="currentColor" strokeDasharray="3 4" />
      </svg>
      <motion.div
        animate={{ y: [0, -6, 0], rotate: [0, 1.5, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        className="relative grid h-32 w-28 place-items-center bg-gradient-to-b from-brand-300 to-brand-700 [clip-path:path('M56_0L112_18V64C112_98_84_118_56_128C28_118_0_98_0_64V18Z')]"
      >
        <KeyRound className="h-10 w-10 -rotate-45 text-[#1a1428]" />
        <motion.div
          className="absolute inset-x-0 h-8 bg-gradient-to-b from-transparent via-white/40 to-transparent"
          animate={{ top: ["-20%", "110%"] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut", repeatDelay: 1 }}
        />
      </motion.div>
    </div>
  )
}

function Radar() {
  const dots = [
    { x: "32%", y: "34%", bad: false },
    { x: "62%", y: "22%", bad: false },
    { x: "44%", y: "60%", bad: true },
    { x: "70%", y: "58%", bad: false },
  ]
  return (
    <div className="relative mx-auto h-[240px] w-[240px]">
      {[1, 0.75, 0.5, 0.25].map(s => (
        <div key={s} className="absolute inset-0 m-auto rounded-full border border-white/[0.07]" style={{ width: `${s * 100}%`, height: `${s * 100}%` }} />
      ))}
      <motion.div
        className="absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,rgba(155,127,224,0.35),transparent_25%)]"
        animate={{ rotate: 360 }}
        transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
      />
      {dots.map((d, i) => (
        <motion.span
          key={i}
          className={d.bad ? "absolute h-2.5 w-2.5 rounded-full bg-rose-500 shadow-[0_0_12px_#f43f5e]" : "absolute h-2 w-2 rounded-full bg-brand-100"}
          style={{ left: d.x, top: d.y }}
          animate={{ opacity: [0.2, 1, 0.2] }}
          transition={{ duration: 4, repeat: Infinity, delay: i * 0.9 }}
        />
      ))}
    </div>
  )
}

function RaidScan() {
  return (
    <div className="relative mx-auto grid h-[220px] place-items-center">
      <div className="absolute bottom-0 h-28 w-[80%] rounded-t-full border-t border-white/[0.06] bg-gradient-to-b from-white/[0.03] to-transparent" />
      <div className="relative">
        {[0, 1].map(i => (
          <span key={i} className="absolute -inset-3 rounded-lg border border-dashed border-white/15" style={{ transform: `rotate(${i * 90}deg)` }} />
        ))}
        <div className="relative grid h-28 w-24 place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-brand-200 to-brand-600 shadow-[0_10px_40px_-10px_rgba(124,92,191,0.9)]">
          <UserRound className="h-10 w-10 text-[#1a1428]" />
          <motion.div
            className="absolute inset-x-0 h-[2px] bg-white shadow-[0_0_12px_white]"
            animate={{ top: ["10%", "90%", "10%"] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>
      </div>
    </div>
  )
}

export function SecuritySection({ more }: { more: string }) {
  return (
    <section className="mx-auto max-w-5xl px-5 py-24">
      <SectionHeading
        icon={<Lock className="h-5 w-5" />}
        title="Serious *Moderation* and *Security*"
        subtitle="Everything you need to keep your community clean, safe and under control."
      />
      <div className="mt-16 grid gap-5 md:grid-cols-2">
        <Card>
          <CardText title="Filters" text="Block links, invites, spoilers, mass mentions and custom words automatically." />
          <FilterGraph />
        </Card>
        <Card delay={0.1}>
          <Shield />
          <CardText title="Fake Permissions" text="Give staff the power to use commands without granting dangerous Discord permissions." />
        </Card>
        <Card>
          <Radar />
          <CardText title="Anti-Nuke" text="Stop mass bans, kicks, channel and role deletes before they wreck your server, with thresholds you choose." />
        </Card>
        <Card delay={0.1}>
          <CardText title="Anti-Raid" text="Catch raids with mass-join detection, new account age and default avatar checks." />
          <RaidScan />
        </Card>
      </div>
      <MorePill count={more} href="/commands?category=moderation" />
    </section>
  )
}
