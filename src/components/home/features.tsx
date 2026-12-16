"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import {
  ArrowRight,
  AtSign,
  BarChart3,
  Eye,
  Gift,
  History,
  Image as ImageIcon,
  MessageSquareReply,
  ScrollText,
  Smile,
  Star,
  Terminal,
  Gem,
  Dices,
} from "lucide-react"
import { Reveal } from "@/components/site/reveal"

const features = [
  { icon: BarChart3, title: "Levels", text: "Leveling system for the members of your server to level up and track experience." },
  { icon: Eye, title: "Snipe", text: "Advanced sniping system to get deleted messages, edits and removed reactions." },
  { icon: Gift, title: "Giveaways", text: "Host giveaways fast and easily for your server's members." },
  { icon: MessageSquareReply, title: "Auto Responders", text: "Set up automatic replies to messages that match a trigger." },
  { icon: Star, title: "Starboard", text: "Highlight the best messages of your server in their own channel." },
  { icon: Smile, title: "Reaction Roles", text: "Let members pick their own roles by reacting to a message." },
  { icon: Gem, title: "Booster Roles", text: "Boosters create and customize their own role with colors and icons." },
  { icon: ScrollText, title: "Logging", text: "Keep track of messages, members, roles and channels in one place." },
  { icon: History, title: "Name History", text: "See previous usernames, avatars and server profiles of anyone." },
  { icon: AtSign, title: "Embed Builder", text: "Design welcome messages and embeds on the web, then paste them in." },
  { icon: ImageIcon, title: "Avatars & Banners", text: "Get the avatar, banner and server profile of any member in full size." },
  { icon: Dices, title: "Fun", text: "8ball, coinflip and more to keep your chat entertained." },
]

/* Iconos en arco sobre el título */
const orbit = [
  { icon: ScrollText, x: -150, y: 88, s: 34 },
  { icon: MessageSquareReply, x: -112, y: 46, s: 38 },
  { icon: BarChart3, x: -62, y: 14, s: 42 },
  { icon: Gift, x: 0, y: 0, s: 50 },
  { icon: Eye, x: 62, y: 14, s: 42 },
  { icon: Star, x: 112, y: 46, s: 38 },
  { icon: ImageIcon, x: 150, y: 88, s: 34 },
]

export function FeaturesSection() {
  return (
    <section className="relative px-5 py-24">
      {/* haz de luz */}
      <div className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-[420px] max-w-3xl bg-[radial-gradient(ellipse_at_top,rgba(124,92,191,0.22),transparent_65%)] [mask-image:linear-gradient(to_bottom,transparent,black_25%,black_60%,transparent)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-[420px] max-w-2xl bg-[repeating-linear-gradient(90deg,rgba(255,255,255,0.025)_0_1px,transparent_1px_14px)] [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />

      <Reveal className="relative mx-auto flex max-w-3xl flex-col items-center text-center">
        <div className="relative h-[120px] w-[360px]">
          {orbit.map((o, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.05 * Math.abs(i - 3), duration: 0.5 }}
              className="absolute grid place-items-center rounded-full border border-white/10 bg-gradient-to-b from-white/[0.09] to-white/[0.02] text-brand-200 shadow-[0_0_30px_-10px_rgba(124,92,191,0.7)]"
              style={{ left: `calc(50% + ${o.x}px - ${o.s / 2}px)`, top: o.y, width: o.s, height: o.s }}
            >
              <o.icon style={{ width: o.s * 0.42, height: o.s * 0.42 }} />
            </motion.span>
          ))}
        </div>
        <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight md:text-[40px]">
          <span className="text-brand-200">Countless</span> more <span className="text-brand-200">Features</span>
        </h2>
        <p className="mt-3 max-w-xl text-[15px] text-white/50">Never worry about needing another bot for anything else, we&apos;ve got all your needs covered.</p>
      </Reveal>

      <div className="relative mx-auto mt-14 grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f, i) => (
          <Reveal
            key={f.title}
            delay={(i % 3) * 0.06}
            className="group rounded-[22px] border border-white/[0.07] bg-[radial-gradient(120%_120%_at_50%_0%,rgba(255,255,255,0.045),rgba(255,255,255,0.01))] p-5 transition hover:border-white/[0.12]"
          >
            <span className="grid h-9 w-9 place-items-center rounded-lg border border-brand-300/20 bg-brand-500/15 text-brand-200">
              <f.icon className="h-4 w-4" />
            </span>
            <p className="mt-4 font-semibold">{f.title}</p>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-white/50">{f.text}</p>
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
