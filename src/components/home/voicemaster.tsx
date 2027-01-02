"use client"

import { useEffect, useState } from "react"
import { Check, Eye, EyeOff, Gavel, Headphones, Lock, LockOpen, Mic, Minus, MonitorSmartphone, Plus, ScrollText, Volume2, Wand2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { site } from "@/lib/site/config"
import { useMessages } from "@/components/site/locale"
import { homeMessages } from "@/lib/i18n/areas/home"
import { BentoCard, CardText } from "@/components/kit/card"
import { SectionHead } from "@/components/kit/headings"
import { MorePill } from "./more-pill"

const buttons = [Lock, LockOpen, Eye, EyeOff, Mic, Gavel, MonitorSmartphone, ScrollText, Plus, Minus]

function ButtonGrid() {
  return (
    <div aria-hidden className="grid grid-cols-5 gap-2.5 sm:gap-3">
      {buttons.map((Icon, i) => (
        <span key={i} className="relative grid h-12 w-12 place-items-center rounded-xl border border-white/[0.09] bg-white/[0.035] text-white/55 sm:h-14 sm:w-14">
          <span className="h-walk ui-loop absolute -inset-px rounded-xl border border-brand-300/60 bg-brand-500/30 shadow-[0_0_24px_-4px_rgba(155,127,224,0.9)]" style={{ animationDelay: `${i * 0.9}s` }} />
          <Icon className="relative h-5 w-5" />
        </span>
      ))}
    </div>
  )
}

function SetupSteps() {
  const m = useMessages(homeMessages)
  const steps = [m("voice.step.server"), m("voice.step.channels"), m("voice.step.done")]
  return (
    <div className="px-7 pb-8 md:px-9">
      <div className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-black/30 px-4 py-3 font-mono text-sm">
        <span className="grid h-6 w-6 place-items-center rounded-full bg-brand-500/30 text-brand-100">
          <Wand2 className="h-3.5 w-3.5" />
        </span>
        <span className="text-white/85">,voicemaster setup</span>
      </div>
      <div className="ml-7 border-l border-white/[0.1] pl-6 pt-2">
        {steps.map((s, i) => (
          <div key={s} className="h-step ui-loop relative py-3" style={{ animationDelay: `${i * 0.8}s` }}>
            <span className="absolute -left-[33px] top-1/2 grid h-4 w-4 -translate-y-1/2 place-items-center rounded-full bg-brand-400 text-[#1a1428]">
              <Check className="h-2.5 w-2.5" />
            </span>
            <span className="text-sm text-white/85">{s}</span>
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
  const [avatars, setAvatars] = useState<Record<string, string>>({})
  useEffect(() => {
    fetch(`${site.api}/users?ids=${PEOPLE.map(p => p.id).join(",")}`)
      .then(r => (r.ok ? r.json() : []))
      .then((list: { id: string; avatar: string }[]) => Array.isArray(list) && setAvatars(Object.fromEntries(list.map(u => [u.id, u.avatar]))))
      .catch(() => {})
  }, [])
  return (
    <div className="px-7 pb-8 text-sm md:px-9">
      <div className="rounded-2xl border border-white/[0.08] bg-black/30 p-4">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-white/35">{m("voice.channels")}</p>
        <p className="mt-3 flex items-center gap-2 text-white/45">
          <Plus className="h-4 w-4" /> Join to Create
        </p>
        <p className="mt-2 flex items-center gap-2 font-medium text-white/90">
          <Volume2 className="h-4 w-4" /> {PEOPLE[0].name}&apos;s channel
        </p>
        <div className="ml-6 mt-2 grid gap-2">
          {PEOPLE.map((p, i) => (
            <div key={p.id} className={cn("flex h-6 items-center gap-2.5 text-white/65", i > 0 && "h-join ui-loop")} style={i ? { animationDelay: `${i * 0.9}s` } : undefined}>
              {avatars[p.id] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={avatars[p.id]} alt="" width={24} height={24} loading="lazy" className="h-6 w-6 shrink-0 rounded-full object-cover" />
              ) : (
                <span className="h-6 w-6 shrink-0 rounded-full bg-gradient-to-br from-brand-300 to-brand-700" />
              )}
              {p.name}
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
