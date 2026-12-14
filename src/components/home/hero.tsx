"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { ChevronRight, Headphones, Music2, ShieldCheck, Sparkles, Ticket } from "lucide-react"
import { site } from "@/lib/site"
import { useLive } from "@/lib/api/live"
import { Counter } from "./counter"

const chips = [
  { icon: ShieldCheck, label: "antinuke", x: "8%", y: "6%", d: 0 },
  { icon: Headphones, label: "voicemaster", x: "34%", y: "30%", d: 0.6 },
  { icon: Music2, label: "last.fm", x: "4%", y: "54%", d: 1.2 },
  { icon: Ticket, label: "tickets", x: "40%", y: "76%", d: 1.8 },
]

export function Hero({ fallbackCommands }: { fallbackCommands: number }) {
  const { data } = useLive()

  return (
    <section className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pb-10 pt-16 md:grid-cols-[1.15fr_1fr] md:pt-28">
      <div>
        <motion.h1
          initial={{ opacity: 0, y: 24, filter: "blur(10px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="font-display text-[44px] font-semibold leading-[1.08] tracking-tight md:text-[60px]"
        >
          lowest is the
          <br />
          <span className="text-gradient">all-in-one</span> bot
          <br />
          your server needs
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="mt-6 max-w-md text-[15px] leading-relaxed text-white/55"
        >
          Moderation, security, voice channels, music and last.fm in one bot. Clean messages, slash and prefix
          commands, and a setup that takes seconds.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="mt-9 flex flex-wrap gap-3"
        >
          <a
            href={site.invite}
            target="_blank"
            rel="noreferrer"
            className="group inline-flex items-center gap-2 rounded-full border border-brand-300/30 bg-gradient-to-b from-brand-500 to-brand-600 px-5 py-2.5 text-sm font-medium shadow-[0_10px_40px_-10px_rgba(124,92,191,0.9)] transition hover:brightness-110"
          >
            <Sparkles className="h-4 w-4 transition-transform group-hover:rotate-12" /> Invite to Discord
          </a>
          <Link
            href="/commands"
            className="group inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-5 py-2.5 text-sm text-white/85 transition hover:bg-white/[0.08]"
          >
            Commands <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </motion.div>
      </div>

      {/* Chips flotando */}
      <div className="relative hidden h-[320px] md:block">
        <div className="absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 glow-orb opacity-60" />
        {chips.map(c => (
          <motion.div
            key={c.label}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1, y: [0, -10, 0] }}
            transition={{
              opacity: { delay: 0.4 + c.d * 0.3, duration: 0.6 },
              scale: { delay: 0.4 + c.d * 0.3, duration: 0.6 },
              y: { delay: c.d, duration: 5, repeat: Infinity, ease: "easeInOut" },
            }}
            style={{ left: c.x, top: c.y }}
            className="absolute flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-[#100e17]/80 px-3 py-2 font-mono text-[12.5px] text-white/80 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.8)] backdrop-blur"
          >
            <span className="grid h-6 w-6 place-items-center rounded-md bg-brand-500/20 text-brand-200 ring-1 ring-inset ring-brand-300/20">
              <c.icon className="h-3.5 w-3.5" />
            </span>
            {c.label}
          </motion.div>
        ))}
      </div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6, duration: 1 }}
        className="col-span-full mt-6 text-center text-sm text-white/50"
      >
        Powering{" "}
        <span className="font-semibold text-white">{data ? <Counter value={data.users} /> : "—"}</span> users across{" "}
        <span className="font-semibold text-white">{data ? <Counter value={data.servers} /> : "—"}</span> communities ·{" "}
        <span className="font-semibold text-white">
          <Counter value={data?.commands || fallbackCommands} />
        </span>{" "}
        commands
      </motion.p>
    </section>
  )
}
