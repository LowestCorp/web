"use client"

import { useEffect, useRef, useState } from "react"
import { Check, Eye, EyeOff, Gavel, Headphones, Lock, LockOpen, Mic, Minus, MonitorSmartphone, Plus, ScrollText, Volume2, Wand2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { site } from "@/lib/site/config"
import { useMessages } from "@/components/site/locale"
import { homeMessages } from "@/lib/i18n/areas/home"
import { BentoCard, CardText } from "@/components/kit/card"
import { SectionHead } from "@/components/kit/headings"
import { MorePill } from "./more-pill"
import { useStory } from "./story"

const buttons = [
  { icon: Lock, fx: "voice.fx.lock" },
  { icon: LockOpen, fx: "voice.fx.unlock" },
  { icon: EyeOff, fx: "voice.fx.hide" },
  { icon: Eye, fx: "voice.fx.show" },
  { icon: Mic, fx: "voice.fx.mic" },
  { icon: Gavel, fx: "voice.fx.kick" },
  { icon: MonitorSmartphone, fx: "voice.fx.devices" },
  { icon: ScrollText, fx: "voice.fx.info" },
  { icon: Plus, fx: "voice.fx.more" },
  { icon: Minus, fx: "voice.fx.less" },
] as const

/** A finger goes through the panel and the channel above answers. */
function ButtonGrid() {
  const m = useMessages(homeMessages)
  const ref = useRef<HTMLDivElement>(null)
  const step = useStory(ref, buttons.length, 1300)
  const { icon: Current, fx } = buttons[step]
  const limit = step === 8 ? 5 : step === 9 ? 3 : 4
  return (
    <div ref={ref} aria-hidden>
      <div className="mb-3 flex items-center gap-2.5 rounded-xl border border-white/[0.09] bg-black/30 px-3.5 py-2.5 text-[13px]">
        <Volume2 className="h-4 w-4 shrink-0 text-white/45" />
        <span className={cn("transition-opacity duration-300", step === 2 && "opacity-30")}>{m("shot.room")}</span>
        <span className="rounded-md bg-white/[0.07] px-1.5 text-[11px] font-semibold tabular-nums text-white/60">{`${limit}/${limit === 3 ? 3 : 5}`}</span>
        <span key={step} className="h-pop ui-loop ml-auto flex items-center gap-1.5 rounded-full bg-brand-500/25 px-2.5 py-0.5 text-[12px] font-semibold text-brand-100">
          <Current className="h-3 w-3" /> {m(fx)}
        </span>
      </div>
      <div className="grid grid-cols-5 gap-2.5 sm:gap-3">
        {buttons.map(({ icon: Icon }, i) => (
          <span key={i} className={cn("relative grid h-12 w-12 place-items-center rounded-xl border border-white/[0.09] bg-white/[0.035] text-white/55 transition-transform duration-200 sm:h-14 sm:w-14", i === step && "scale-[0.92] text-white")}>
            <span className={cn("absolute -inset-px rounded-xl border border-brand-300/60 bg-brand-500/35 shadow-[0_0_24px_-4px_rgba(155,127,224,0.9)] transition-opacity duration-300", i === step ? "opacity-100" : "opacity-0")} />
            <Icon className="relative h-5 w-5" />
          </span>
        ))}
      </div>
    </div>
  )
}

const COMMAND = ",voicemaster setup"

/** The command types itself, then each step spins and ticks. */
function SetupSteps() {
  const m = useMessages(homeMessages)
  const ref = useRef<HTMLDivElement>(null)
  const typed = COMMAND.length
  const step = useStory(ref, typed + 32, 110)
  const steps = [m("voice.step.server"), m("voice.step.channels"), m("voice.step.done")]
  return (
    <div ref={ref} className="px-7 pb-8 md:px-9">
      <div className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-black/30 px-4 py-3 font-mono text-sm">
        <span className="grid h-6 w-6 place-items-center rounded-full bg-brand-500/30 text-brand-100">
          <Wand2 className="h-3.5 w-3.5" />
        </span>
        <span className="text-white/85">
          <span translate="no">{COMMAND.slice(0, step)}</span>
          <span className="h-caret ui-loop ml-px inline-block h-4 w-[7px] translate-y-[3px] bg-brand-200" />
        </span>
      </div>
      <div className="ml-7 border-l border-white/[0.1] pl-6 pt-2">
        {steps.map((s, i) => {
          const at = typed + 3 + i * 6
          const done = step >= at + 5
          return (
            <div key={s} data-on={step >= at || undefined} className="h-line relative py-3">
              <span className={cn("absolute -left-[33px] top-1/2 grid h-4 w-4 -translate-y-1/2 place-items-center rounded-full", done ? "bg-brand-400 text-[#1a1428]" : "bg-[#1a1428]")}>
                {done ? <Check className="h-2.5 w-2.5" /> : <span className="h-spin ui-loop h-4 w-4 rounded-full border-2 border-brand-300/30 border-t-brand-200" />}
              </span>
              <span className="text-sm text-white/85">{s}</span>
            </div>
          )
        })}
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
  const ref = useRef<HTMLDivElement>(null)
  // People in the room: they arrive one by one, then drift out.
  const ROOM = [1, 2, 3, 4, 3, 2, 3, 4]
  const inside = ROOM[useStory(ref, ROOM.length, 1200)]
  const [avatars, setAvatars] = useState<Record<string, string>>({})
  useEffect(() => {
    fetch(`${site.api}/users?ids=${PEOPLE.map(p => p.id).join(",")}`)
      .then(r => (r.ok ? r.json() : []))
      .then((list: { id: string; avatar: string }[]) => Array.isArray(list) && setAvatars(Object.fromEntries(list.map(u => [u.id, u.avatar]))))
      .catch(() => {})
  }, [])
  return (
    <div ref={ref} className="px-7 pb-8 text-sm md:px-9">
      <div className="rounded-2xl border border-white/[0.08] bg-black/30 p-4">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-white/35">{m("voice.channels")}</p>
        <p className="mt-3 flex items-center gap-2 text-white/45">
          <Plus className="h-4 w-4" /> Join to Create
        </p>
        <p className="mt-2 flex items-center gap-2 font-medium text-white/90">
          <Volume2 className="h-4 w-4" /> {PEOPLE[0].name}&apos;s channel
          <span className="ml-auto rounded-md bg-white/[0.07] px-1.5 text-[11px] tabular-nums text-white/60">{`${inside}/4`}</span>
        </p>
        <div className="ml-6 mt-2 grid gap-2">
          {PEOPLE.map((p, i) => (
            <div key={p.id} data-on={i < inside || undefined} className="h-line h-line-x flex h-6 items-center gap-2.5 text-white/65">
              {avatars[p.id] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={avatars[p.id]} alt="" width={24} height={24} loading="lazy" className="h-6 w-6 shrink-0 rounded-full object-cover" />
              ) : (
                <span className="h-6 w-6 shrink-0 rounded-full bg-gradient-to-br from-brand-300 to-brand-700" />
              )}
              {p.name}
              {i < inside && (
                <span aria-hidden className="ml-auto flex h-3 items-end gap-[2px]">
                  {[0, 1, 2].map(b => <i key={b} className="h-eq ui-loop h-full w-[3px] rounded-sm bg-emerald-400/80" style={{ animationDelay: `${(i + b) * -0.27}s` }} />)}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function VoicemasterSection() {
  const m = useMessages(homeMessages)
  return (
    <>
      <SectionHead icon={<Headphones className="h-6 w-6" />} title={m("voice.title")} subtitle={m("voice.subtitle")} />
      <div className="mx-auto mt-14 grid max-w-[1100px] gap-5 px-4 md:grid-cols-2">
        <BentoCard className="md:col-span-2">
          <div className="flex flex-col items-center justify-between gap-2 pb-8 md:flex-row md:gap-8 md:pb-0 md:pr-10">
            <CardText title={m("voice.interface.title")} text={m("voice.interface.text")} className="self-start md:self-center md:py-12" />
            <ButtonGrid />
          </div>
        </BentoCard>
        <BentoCard>
          <CardText title={m("voice.setup.title")} text={m("voice.setup.text")} />
          <SetupSteps />
        </BentoCard>
        <BentoCard delay={0.1}>
          <CardText title={m("voice.own.title")} text={m("voice.own.text")} />
          <Channels />
        </BentoCard>
      </div>
      <MorePill count="15+" href="/commands?category=utility" />
    </>
  )
}
