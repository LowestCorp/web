"use client"

import { useMessages, useT } from "@/components/site/locale"
import { homeMessages } from "@/lib/i18n/areas/home"
import { DEFAULT_SETTINGS } from "@/lib/site-settings"
import Link from "next/link"
import { useEffect, useRef, useState, type CSSProperties } from "react"
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion"
import { useActive } from "./motion"
import { BarChart3, ChevronRight, Eye, Gift, Headphones, Music2, ScrollText, ShieldCheck, SmilePlus, Sparkles, Star, Ticket } from "lucide-react"
import { useSite } from "@/components/site/settings"
import { useLive } from "@/lib/api/live"
import { Counter } from "./counter"
import { PREFIX_NOTICE_ENABLED, PrefixPill } from "@/components/site/prefix-notice"

const chips: { icon: typeof Eye; label: string; key?: keyof typeof homeMessages.en }[] = [
  { icon: ShieldCheck, label: "antinuke" },
  { icon: Headphones, label: "voicemaster" },
  { icon: Music2, label: "last.fm" },
  { icon: Ticket, label: "tickets", key: "chips.tickets" },
  { icon: Star, label: "starboard" },
  { icon: Gift, label: "giveaways", key: "chips.giveaways" },
  { icon: BarChart3, label: "levels", key: "chips.levels" },
  { icon: SmilePlus, label: "reaction roles", key: "chips.reactionRoles" },
  { icon: ScrollText, label: "logging", key: "chips.logging" },
  { icon: Eye, label: "snipe" },
]
const X = [-70, 60, -40, 80, -80, 30]
const delay = (s: number) => ({ "--d": `${s}s` }) as CSSProperties

/** Title word by word. Keeps the *highlight* and line-break syntax of the site settings. */
function HeroTitle({ text }: { text: string }) {
  let n = 0
  return (
    <>
      {text.split("\n").map((line, i) => (
        <span key={i} className="block">
          {line.split(/(\*[^*]+\*)/g).map((part, j) => {
            const on = /^\*[^*]+\*$/.test(part)
            return (on ? part.slice(1, -1) : part).split(/(\s+)/).map((word, k) =>
              word.trim() ? (
                <span key={`${j}-${k}`} className={`rise word ${on ? "text-gradient" : ""}`} style={delay(0.12 + n++ * 0.07)}>{word}</span>
              ) : (
                word
              ),
            )
          })}
        </span>
      ))}
    </>
  )
}

/** Columna de comandos que va subiendo en zigzag, como la de bleed. */
function ChipColumn() {
  const m = useMessages(homeMessages)
  const [tick, setTick] = useState(0)
  const ref = useRef<HTMLDivElement>(null)
  const active = useActive(ref)
  useEffect(() => {
    if (!active) return
    const t = setInterval(() => setTick(v => v + 1), 2200)
    return () => clearInterval(t)
  }, [active])
  // posiciones -1..3: la -1 sale por arriba, la 3 entra por abajo
  const slots = [-1, 0, 1, 2, 3]
  return (
    <div ref={ref} className="relative h-[300px] [mask-image:linear-gradient(transparent,black_18%,black_82%,transparent)]">
      {slots.map(slot => {
        const n = tick + slot
        const c = chips[((n % chips.length) + chips.length) % chips.length]
        const visible = slot >= 0 && slot <= 2
        return (
          <motion.div
            key={n}
            initial={{ opacity: 0, y: 3 * 92 + 40, x: X[((n % X.length) + X.length) % X.length] }}
            animate={{
              opacity: visible ? 1 : 0,
              y: slot * 92 + 40,
              x: X[((n % X.length) + X.length) % X.length],
            }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
            className="absolute left-1/2 top-0 -ml-16"
          >
            <span
              className="chip-float flex items-center gap-2.5 rounded-2xl border border-white/[0.07] px-3 py-2 font-mono text-[12.5px] text-white/85 shadow-lg"
              style={{ background: "linear-gradient(180deg, rgba(43,34,64,0.55) 0%, rgba(20,18,28,0.2) 50%, rgba(43,34,64,0.55) 100%)", animationDelay: `${(((n % 5) + 5) % 5) * -1}s` }}
            >
            <span className="grid h-6 w-6 place-items-center rounded-md bg-brand-500/20 text-brand-200 ring-1 ring-inset ring-brand-300/20">
              <c.icon className="h-3.5 w-3.5" />
            </span>
            {c.key ? m(c.key) : c.label}
            </span>
          </motion.div>
        )
      })}
    </div>
  )
}

export function Hero({ fallbackCommands }: { fallbackCommands: number }) {
  const { data } = useLive()
  const site = useSite()
  const t = useT()
  const m = useMessages(homeMessages)
  const { title, subtitle } = site.hero
  const { scrollY } = useScroll()
  const lift = useTransform(scrollY, [0, 600], [0, -110])
  const fade = useTransform(scrollY, [0, 500], [1, 0.25])
  const reduced = useReducedMotion()

  return (
    <section className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pb-10 pt-16 md:grid-cols-[1.15fr_1fr] md:pt-28">
      {/* Como bleed: centrado en móvil, a la izquierda en escritorio. */}
      <motion.div style={reduced ? undefined : { y: lift, opacity: fade }} className="flex flex-col items-center text-center md:items-start md:text-left">
        <div className="rise max-w-full">
        {PREFIX_NOTICE_ENABLED ? <PrefixPill className="mb-6" /> : <Link href="/changelog" className="group mb-6 inline-flex items-center gap-2 rounded-full border border-brand-300/20 bg-brand-400/5 px-4 py-2 text-xs text-brand-200 transition hover:bg-brand-400/15">
          <span className="h-1.5 w-1.5 rounded-full bg-brand-300 motion-safe:animate-pulse" />
            {t("hero.new")}{" "}<ChevronRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
          </Link>}
        </div>
        <h1 className="font-display text-[44px] font-semibold leading-[1.08] tracking-tight md:text-[60px]">
          <HeroTitle text={title.toLowerCase() === DEFAULT_SETTINGS.hero.title.toLowerCase() ? m("default.hero.title") : title} />
        </h1>
        <p className="rise mt-6 max-w-md text-[15px] leading-relaxed text-white/55" style={delay(0.55)}>
          {subtitle.toLowerCase() === DEFAULT_SETTINGS.hero.subtitle.toLowerCase() ? m("default.hero.subtitle") : subtitle}
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3 md:justify-start">
          <a
            href={site.links.invite}
            target="_blank"
            rel="noreferrer"
            style={delay(0.7)}
            className="rise shine shine-auto group inline-flex items-center gap-2 rounded-full border border-brand-300/30 bg-gradient-to-b from-brand-500 to-brand-600 px-5 py-2.5 text-sm font-medium shadow-[0_10px_40px_-10px_rgba(124,92,191,0.9)] transition hover:brightness-110"
          >
            <Sparkles className="h-4 w-4 transition-transform group-hover:rotate-12" /> {t("hero.invite")}
          </a>
          <Link
            href="/commands"
            style={delay(0.8)}
            className="rise shine group inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-5 py-2.5 text-sm text-white/85 transition hover:bg-white/[0.08]"
          >
            {t("nav.commands")} <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </motion.div>

      {/* Comandos subiendo */}
      <div className="relative hidden md:block">
        <div className="absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 glow-orb opacity-50" />
        <ChipColumn />
      </div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6, duration: 1 }}
        className="col-span-full mt-16 text-center text-[17px] text-white/55"
      >
        {t("hero.powering")}{" "}
        <span className="font-semibold text-white">{data ? <Counter value={data.users} /> : "—"}</span> {t("hero.users")}{" "}
        <span className="font-semibold text-white">{data ? <Counter value={data.servers} /> : "—"}</span> {t("hero.communities")}
      </motion.p>
    </section>
  )
}
