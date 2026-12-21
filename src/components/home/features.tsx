"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import {
  ArrowRight,
  BarChart3,
  Gem,
  Gift,
  Globe,
  Headphones,
  Image as ImageIcon,
  MessageSquareReply,
  ScrollText,
  ShieldCheck,
  Smile,
  Star,
  Terminal,
  Ticket,
  Volume2,
} from "lucide-react"
import { Reveal } from "@/components/site/reveal"

const features = [
  { icon: Globe, title: "Browser Searching", text: "Look things up on the web without ever leaving Discord." },
  { icon: Volume2, title: "Text To Speech", text: "Have lowest read messages out loud inside your voice channels." },
  { icon: BarChart3, title: "Levels", text: "Reward activity with XP, level-up roles and server leaderboards." },
  { icon: Gift, title: "Giveaways", text: "Launch giveaways in seconds with requirements, winners and rerolls." },
  { icon: Smile, title: "Reaction Roles", text: "Members grab their own roles just by tapping a reaction." },
  { icon: Gem, title: "Booster Roles", text: "Server boosters design a personal role with their own color and icon." },
  { icon: Star, title: "Starboard", text: "The best messages get pinned to a showcase channel by your community." },
  { icon: MessageSquareReply, title: "Auto Responders", text: "Reply automatically whenever a message matches your trigger." },
  { icon: Ticket, title: "Tickets", text: "Private support channels with panels, transcripts and staff controls." },
  { icon: Headphones, title: "VoiceMaster", text: "Members spin up and manage their own temporary voice channels." },
  { icon: ShieldCheck, title: "Moderation", text: "Bans, mutes, warns and anti-raid tools to keep your server safe." },
  { icon: ScrollText, title: "Logging", text: "A full audit trail of messages, members, roles and channels." },
]

/* Arco de burbujas: la central es la mayor y bajan hacia los extremos. */
const orbit = [
  { icon: ScrollText, x: -270, y: 128, s: 84, d: 0.3 },
  { icon: MessageSquareReply, x: -140, y: 52, s: 96, d: 0.15 },
  { icon: Gift, x: 0, y: 0, s: 112, d: 0 },
  { icon: Star, x: 140, y: 52, s: 96, d: 0.15 },
  { icon: ImageIcon, x: 270, y: 128, s: 84, d: 0.3 },
]

/* Partículas fijas (sin Math.random para no romper la hidratación). */
const dots = [
  { x: -330, y: 40, r: 3, t: 0 }, { x: -230, y: 10, r: 2, t: 1.2 }, { x: -90, y: -10, r: 2, t: 2.1 },
  { x: -190, y: 170, r: 2, t: 0.6 }, { x: -320, y: 200, r: 3, t: 1.8 }, { x: 90, y: -6, r: 3, t: 0.9 },
  { x: 220, y: 6, r: 2, t: 1.5 }, { x: 330, y: 56, r: 3, t: 0.3 }, { x: 190, y: 176, r: 2, t: 2.4 },
  { x: 320, y: 206, r: 2, t: 1.1 }, { x: -60, y: 110, r: 2, t: 2.7 }, { x: 70, y: 120, r: 2, t: 0.4 },
]

export function FeaturesSection() {
  return (
    <section className="relative px-5 py-28">
      {/* haz de luz */}
      <div className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-[520px] max-w-4xl bg-[radial-gradient(ellipse_at_top,rgba(124,92,191,0.24),transparent_65%)] [mask-image:linear-gradient(to_bottom,transparent,black_25%,black_60%,transparent)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-[520px] max-w-2xl bg-[repeating-linear-gradient(90deg,rgba(255,255,255,0.025)_0_1px,transparent_1px_14px)] [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />

      <Reveal className="relative mx-auto flex max-w-3xl flex-col items-center text-center">
        <div className="relative h-[170px] w-full sm:h-[290px]">
          <div className="absolute left-1/2 top-0 h-[290px] w-[720px] origin-top -translate-x-1/2 scale-[0.5] sm:scale-100">
            {/* halo */}
            <div className="absolute left-1/2 top-[40px] h-[240px] w-[520px] -translate-x-1/2 rounded-full bg-brand-500/20 blur-[80px]" />
            {dots.map((p, i) => (
              <span
                key={i}
                aria-hidden
                className="feat-dot absolute rounded-full bg-brand-200/70"
                style={{ left: `calc(50% + ${p.x}px)`, top: p.y, width: p.r * 2, height: p.r * 2, animationDelay: `${p.t}s` }}
              />
            ))}
            {orbit.map((o, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, y: 16, scale: 0.9 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.08 * Math.abs(i - 2), duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="absolute"
                style={{ left: `calc(50% + ${o.x}px - ${o.s / 2}px)`, top: o.y, width: o.s, height: o.s }}
              >
                <span
                  className="feat-bubble grid h-full w-full place-items-center rounded-full border border-white/10 bg-gradient-to-b from-white/[0.1] to-white/[0.02] text-brand-200/80 shadow-[0_0_50px_-10px_rgba(124,92,191,0.75)]"
                  style={{ animationDelay: `${o.d * 4}s` }}
                >
                  <o.icon style={{ width: o.s * 0.4, height: o.s * 0.4 }} strokeWidth={1.5} />
                </span>
              </motion.span>
            ))}
          </div>
        </div>
        <h2 className="mt-2 font-display text-4xl font-semibold tracking-tight md:text-[56px] md:leading-[1.05]">
          Countless more <span className="text-gradient">Features</span>
        </h2>
        <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-white/50 md:text-base">Need a bot for something else? lowest already covers it, so your server stays in one place.</p>
      </Reveal>

      <div className="relative mx-auto mt-16 grid max-w-6xl gap-5 md:grid-cols-2 lg:grid-cols-3">
        {features.map((f, i) => (
          <Reveal
            key={f.title}
            delay={(i % 3) * 0.07}
            className="group flex min-h-[200px] flex-col rounded-[28px] border border-white/[0.07] bg-[radial-gradient(120%_120%_at_50%_0%,rgba(255,255,255,0.05),rgba(255,255,255,0.01))] p-7 transition-colors hover:border-brand-300/25"
          >
            <span className="grid h-12 w-12 place-items-center rounded-xl border border-brand-300/20 bg-brand-500/15 text-brand-200 transition-colors group-hover:bg-brand-500/25">
              <f.icon className="h-5 w-5" />
            </span>
            <p className="mt-6 font-display text-[19px] font-semibold tracking-tight">{f.title}</p>
            <p className="mt-2 text-[14.5px] leading-relaxed text-white/50">{f.text}</p>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

/** "Over N+ Commands" con línea a los lados y botón a la lista completa. */
export function CommandsDivider({ total }: { total: string }) {
  return (
    <section className="px-5 pb-24 pt-4">
      <Reveal className="mx-auto flex max-w-4xl items-center gap-6">
        <span className="h-px flex-1 bg-gradient-to-r from-transparent to-white/15" />
        <p className="font-display text-2xl font-medium tracking-tight md:text-[28px]">
          Over <span className="text-brand-200">{total}</span> Commands
        </p>
        <span className="h-px flex-1 bg-gradient-to-l from-transparent to-white/15" />
      </Reveal>
      <Reveal delay={0.1} className="mt-8 flex justify-center">
        <Link
          href="/commands"
          className="group inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-5 py-2.5 text-sm transition hover:border-brand-300/30 hover:bg-white/[0.06]"
        >
          <Terminal className="h-4 w-4 text-white/60" /> All Commands
          <ArrowRight className="h-4 w-4 text-white/60 transition group-hover:translate-x-0.5" />
        </Link>
      </Reveal>
    </section>
  )
}
