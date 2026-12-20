"use client"

import Link from "next/link"
import { motion, useScroll, useTransform } from "framer-motion"
import { ChevronRight, Sparkles } from "lucide-react"
import { Fancy, useSite } from "@/components/site/settings"
import { useLive } from "@/lib/api/live"
import { Counter } from "./counter"

export function Hero({ fallbackCommands }: { fallbackCommands: number }) {
  const { data } = useLive()
  const site = useSite()
  const { scrollY } = useScroll()
  const lift = useTransform(scrollY, [0, 600], [0, -110])
  const fade = useTransform(scrollY, [0, 500], [1, 0.25])

  return (
    <section className="relative mx-auto flex max-w-4xl flex-col items-center px-5 pb-10 pt-16 text-center md:pt-32">
      <div className="pointer-events-none absolute left-1/2 top-24 -z-10 h-72 w-[520px] max-w-full -translate-x-1/2 glow-orb opacity-40" />
      <motion.div style={{ y: lift, opacity: fade }} className="flex flex-col items-center">
        <Link href="/changelog" className="group mb-6 inline-flex items-center gap-2 rounded-full border border-brand-300/20 bg-brand-400/5 px-4 py-2 text-xs text-brand-200 transition hover:bg-brand-400/15">
          <span className="h-1.5 w-1.5 rounded-full bg-brand-300 motion-safe:animate-pulse" />
          What’s new in lowest <ChevronRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
        </Link>
        <motion.h1
          initial={{ opacity: 0, y: 24, filter: "blur(10px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="font-display text-[40px] font-semibold leading-[1.12] tracking-tight md:text-[58px]"
        >
          <Fancy text={site.hero.title} />
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="mt-6 max-w-xl text-[16px] leading-relaxed text-white/55"
        >
          {site.hero.subtitle}
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="mt-10 flex flex-wrap justify-center gap-3"
        >
          <a
            href={site.links.invite}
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
      </motion.div>


      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6, duration: 1 }}
        className="mt-20 text-center text-[17px] text-white/55"
      >
        Powering{" "}
        <span className="font-semibold text-white">{data ? <Counter value={data.users} /> : "—"}</span> users across{" "}
        <span className="font-semibold text-white">{data ? <Counter value={data.servers} /> : "—"}</span> communities
      </motion.p>
    </section>
  )
}
