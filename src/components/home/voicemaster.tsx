"use client"

import { useEffect, useRef, useState } from "react"
import { useActive } from "./motion"
import { motion } from "framer-motion"
import { Check, Eye, EyeOff, Gavel, Headphones, Lock, LockOpen, Mic, Minus, MonitorSmartphone, Plus, ScrollText, Volume2, Wand2 } from "lucide-react"
import { SectionHeading } from "@/components/site/reveal"
import { cn } from "@/lib/utils"
import { site } from "@/lib/site"
import { useMessages } from "@/components/site/locale"
import { homeMessages } from "@/lib/i18n/areas/home"
import { Card, CardText, MorePill } from "./bits"

const buttons = [Lock, LockOpen, Eye, EyeOff, Mic, Gavel, MonitorSmartphone, ScrollText, Plus, Minus]

function ButtonGrid() {
  const [active, setActive] = useState(0)
  const ref = useRef<HTMLDivElement>(null)
  const running = useActive(ref)
  useEffect(() => {
    if (!running) return
    const t = setInterval(() => setActive(a => (a + 1) % buttons.length), 900)
    return () => clearInterval(t)
  }, [running])
  return (
    <div ref={ref} className="flex flex-col items-end gap-3">
      {[buttons.slice(0, 5), buttons.slice(5)].map((row, r) => (
        <div key={r} className={cn("flex gap-3", r === 1 && "md:mr-6")}>
          {row.map((Icon, i) => {
            const idx = r * 5 + i
            const on = idx === active
            return (
              <motion.div
                key={idx}
                animate={{ y: on ? -3 : 0 }}
                className={cn(
                  "grid h-12 w-12 place-items-center rounded-xl border transition-colors duration-300 md:h-14 md:w-14",
                  on
                    ? "border-brand-300/50 bg-brand-500/25 text-brand-100 shadow-[0_0_24px_-4px_rgba(155,127,224,0.8)]"
                    : "border-white/[0.08] bg-white/[0.03] text-white/50",
                )}
              >
                <Icon className="h-5 w-5" />
              </motion.div>
            )
          })}
        </div>
      ))}
    </div>
  )
}

function SetupSteps() {
  const m = useMessages(homeMessages)
  const steps = [m("voice.step.server"), m("voice.step.channels"), m("voice.step.done")]
  // Starts complete: that is what stays on screen with reduced motion.
  const [done, setDone] = useState(steps.length)
  const ref = useRef<HTMLDivElement>(null)
  const running = useActive(ref)
  useEffect(() => {
    if (!running) return
    const t = setInterval(() => setDone(d => (d >= steps.length ? 0 : d + 1)), 1100)
    return () => clearInterval(t)
  }, [running, steps.length])
  return (
    <div ref={ref} className="px-7 pb-8">
      <div className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.03] px-4 py-3 font-mono text-sm">
        <span className="grid h-6 w-6 place-items-center rounded-full bg-brand-500/30 text-brand-100">
          <Wand2 className="h-3.5 w-3.5" />
        </span>
        <span className="text-white/80">,voicemaster setup</span>
      </div>
      <div className="ml-7 border-l border-white/[0.08] pl-6 pt-2">
        {steps.map((s, i) => (
          <div key={s} className="relative py-3">
            <span
              className={cn(
                "absolute -left-[33px] top-1/2 grid h-4 w-4 -translate-y-1/2 place-items-center rounded-full border transition-colors duration-300",
                i < done ? "border-brand-300 bg-brand-400 text-[#1a1428]" : "border-white/15 bg-[#14121b]",
              )}
            >
              {i < done && <Check className="h-2.5 w-2.5" />}
            </span>
            <span className={cn("text-sm transition-colors duration-300", i < done ? "text-white/85" : "text-white/30")}>{s}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

const PEOPLE = [
  { id: "1453149320546095198", name: "ilicitar" },
  { id: "632491007170052127", name: "ii_v" },
  { id: "1227331345680699435", name: "xme" },
  { id: "1356013188235133009", name: "Bri" },
]

function Channels() {
  const m = useMessages(homeMessages)
  const [count, setCount] = useState(PEOPLE.length)
  const ref = useRef<HTMLDivElement>(null)
  const running = useActive(ref)
  useEffect(() => {
    if (!running) return
    const t = setInterval(() => setCount(c => (c >= PEOPLE.length ? 1 : c + 1)), 1400)
    return () => clearInterval(t)
  }, [running])
  const [avatars, setAvatars] = useState<Record<string, string>>({})
  useEffect(() => {
    fetch(`${site.api}/users?ids=${PEOPLE.map(p => p.id).join(",")}`)
      .then(r => (r.ok ? r.json() : []))
      .then((list: { id: string; avatar: string }[]) => Array.isArray(list) && setAvatars(Object.fromEntries(list.map(u => [u.id, u.avatar]))))
      .catch(() => {})
  }, [])
  return (
    <div ref={ref} className="px-7 pb-8 pt-6 text-sm md:px-9">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-white/35">{m("voice.channels")}</p>
      <p className="mt-3 flex items-center gap-2 text-white/45">
        <Volume2 className="h-4 w-4" /> Join to Create
      </p>
      <p className="mt-2 flex items-center gap-2 font-medium text-white/90">
        <Volume2 className="h-4 w-4" /> {PEOPLE[0].name}&apos;s channel
      </p>
      {/* Altura fija: las filas siempre ocupan su sitio, solo cambia la opacidad (no mueve la página). */}
      <div className="ml-6 mt-1.5 grid h-[124px] content-start gap-2">
        {PEOPLE.map((p, i) => (
          <motion.div
            key={p.id}
            initial={false}
            animate={{ opacity: i < count ? 1 : 0, x: i < count ? 0 : -8 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="flex h-6 items-center gap-2.5 text-white/65"
            aria-hidden={i >= count}
          >
            {avatars[p.id] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={avatars[p.id]} alt="" className="h-6 w-6 shrink-0 rounded-full object-cover" />
            ) : (
              <span className="h-6 w-6 shrink-0 rounded-full bg-gradient-to-br from-brand-300 to-brand-700" style={{ filter: `hue-rotate(${i * 25}deg)` }} />
            )}
            {p.name}
          </motion.div>
        ))}
      </div>
    </div>
  )
}

export function VoicemasterSection() {
  const m = useMessages(homeMessages)
  return (
    <section className="mx-auto max-w-5xl px-5 py-24">
      <SectionHeading
        icon={<Headphones className="h-5 w-5" />}
        title={m("voice.title")}
        subtitle={m("voice.subtitle")}
      />
      <div className="mt-16 grid gap-5 md:grid-cols-2">
        <Card className="md:col-span-2">
          <div className="flex flex-col items-start justify-between gap-8 p-7 md:flex-row md:items-center md:p-10">
            <div>
              <h3 className="font-display text-xl font-medium text-brand-200">{m("voice.interface.title")}</h3>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/50">
                {m("voice.interface.text")}
              </p>
            </div>
            <ButtonGrid />
          </div>
        </Card>
        <Card>
          <CardText title={m("voice.setup.title")} text={m("voice.setup.text")} />
          <SetupSteps />
        </Card>
        <Card delay={0.1}>
          <CardText title={m("voice.own.title")} text={m("voice.own.text")} />
          <Channels />
        </Card>
      </div>
      <MorePill count="15+" href="/commands?category=utility" />
    </section>
  )
}
