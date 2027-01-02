"use client"

import { useRef, type CSSProperties, type ReactNode } from "react"
import { Gift, Hash, MoonStar, PartyPopper, ShieldAlert } from "lucide-react"
import { useMessages } from "@/components/site/locale"
import { BotAvatar, useSite } from "@/components/site/settings"
import { homeMessages } from "@/lib/i18n/areas/home"
import { BentoCard, CardText } from "@/components/kit/card"
import { SectionHead } from "@/components/kit/headings"
import { cn } from "@/lib/utils"
import { useStory } from "./story"
import { Odometer } from "./odometer"

/** Screen of a demo. Everything inside is made up, and says so. */
function Stage({ label, children, innerRef }: { label: ReactNode; children: ReactNode; innerRef: React.Ref<HTMLDivElement> }) {
  const m = useMessages(homeMessages)
  return (
    <div ref={innerRef} className="mx-5 mt-5 flex h-[236px] flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-black/30 md:mx-7 md:mt-7">
      <div className="flex shrink-0 items-center gap-2 border-b border-white/[0.06] px-3.5 py-2 text-[12px] font-semibold text-white/60">
        {label}
        <span className="ml-auto rounded-full border border-brand-300/30 px-2 py-px text-[10.5px] font-semibold uppercase tracking-wider text-brand-200">{m("demo.example")}</span>
      </div>
      <div className="relative min-h-0 flex-1 p-3.5 text-[13px]">{children}</div>
    </div>
  )
}

const channel = (name: string) => (
  <>
    <Hash className="h-3.5 w-3.5 text-white/35" /> {name}
  </>
)

/** A line that stays in the layout and appears when `on`. */
function Line({ on, className, children }: { on: boolean; className?: string; children: ReactNode }) {
  return <div className={cn("h-line", className)} data-on={on || undefined}>{children}</div>
}

const Dot = ({ hue }: { hue: string }) => <span className="h-7 w-7 shrink-0 rounded-full" style={{ background: hue }} />

function Honeypot() {
  const m = useMessages(homeMessages)
  const ref = useRef<HTMLDivElement>(null)
  const step = useStory(ref, 7, 950)
  return (
    <Stage innerRef={ref} label={channel(m("demo.trap.channel"))}>
      <p className="text-[12px] text-white/40">{m("demo.trap.waiting")}</p>
      <div className="mt-3 space-y-2">
        {[1, 2].map(n => (
          <Line key={n} on={step >= n} className="flex items-center gap-2.5">
            <Dot hue="linear-gradient(135deg,#fb7185,#881337)" />
            <span className={cn("min-w-0 truncate rounded-lg bg-white/[0.05] px-2.5 py-1.5 transition-colors", step >= 3 ? "text-white/30 line-through" : "text-white/85")}>
              {m("demo.trap.spam")}
            </span>
          </Line>
        ))}
        <Line on={step >= 4} className="flex items-center gap-2 rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-rose-200">
          <ShieldAlert className="h-4 w-4 shrink-0" /> {m("demo.trap.done")}
        </Line>
      </div>
      {step === 3 && <span aria-hidden className="h-flash ui-loop pointer-events-none absolute inset-0 bg-rose-500/20" />}
    </Stage>
  )
}

function Welcome() {
  const m = useMessages(homeMessages)
  const site = useSite()
  const ref = useRef<HTMLDivElement>(null)
  const step = useStory(ref, 6, 1100)
  return (
    <Stage innerRef={ref} label={channel(m("demo.welcome.channel"))}>
      <Line on={step >= 1} className="flex items-center gap-2 text-[12.5px] text-white/50">
        <span className="text-emerald-300">→</span> {m("demo.welcome.joined")}
      </Line>
      <div className="relative mt-3 flex gap-2.5">
        <BotAvatar size={28} />
        <div className="min-w-0 flex-1">
          <p className="text-[12.5px] font-semibold text-brand-200">{site.name}</p>
          {step === 2 && (
            <span aria-hidden className="h-typing ui-loop absolute mt-2 flex gap-1">
              <i /><i /><i />
            </span>
          )}
          <Line on={step >= 3} className="mt-1 rounded-lg border-l-[3px] border-brand-400 bg-white/[0.05] px-3 py-2">
            <p className="font-semibold text-white">{m("demo.welcome.title")}</p>
            <p className="mt-0.5 text-white/65">{m("demo.welcome.text")}</p>
          </Line>
          <Line on={step >= 4} className="mt-2 flex gap-1.5">
            {["👋", "💜"].map((e, i) => (
              <span key={e} className="rounded-md border border-brand-300/30 bg-brand-500/15 px-2 py-0.5 text-[12px] tabular-nums">
                {`${e} ${step >= 5 ? 5 - i * 2 : 1}`}
              </span>
            ))}
          </Line>
        </div>
      </div>
    </Stage>
  )
}

const CONFETTI = Array.from({ length: 14 }, (_, i) => ({
  "--x": `${Math.round(Math.cos((i / 14) * Math.PI * 2) * (60 + (i % 3) * 25))}px`,
  "--y": `${Math.round(Math.sin((i / 14) * Math.PI * 2) * (45 + (i % 4) * 14))}px`,
  background: ["#c4b5fd", "#f0abfc", "#fde68a", "#86efac"][i % 4],
}) as CSSProperties)

function Giveaway() {
  const m = useMessages(homeMessages)
  const ref = useRef<HTMLDivElement>(null)
  const step = useStory(ref, 9, 850)
  const ended = step >= 4
  return (
    <Stage innerRef={ref} label={channel(m("demo.give.channel"))}>
      <div className="rounded-xl border border-white/[0.08] bg-white/[0.04] p-3.5">
        <p className="flex items-center gap-2 font-semibold text-white">
          <Gift className="h-4 w-4 text-brand-200" /> {m("demo.give.prize")}
        </p>
        <p className="mt-2 text-white/55">
          <span>{ended ? m("demo.give.ended") : m("demo.give.endsIn", { s: 4 - step })}</span>
          <span className="tabular-nums">{` · ${m("demo.give.entries", { n: 38 + Math.min(step, 4) * 3 })}`}</span>
        </p>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div className="h-full origin-left rounded-full bg-brand-300 transition-transform duration-700 ease-linear" style={{ transform: `scaleX(${Math.min(1, (step + 1) / 5)})` }} />
        </div>
      </div>
      <Line on={ended} className="mt-3 flex items-center justify-center gap-2 rounded-lg bg-brand-500/20 px-3 py-2.5 font-semibold text-brand-100">
        <PartyPopper className="h-4 w-4" /> {m("demo.give.winner")}
      </Line>
      {ended && step < 7 && (
        <span aria-hidden className="pointer-events-none absolute left-1/2 top-[70%]">
          {CONFETTI.map((s, i) => <i key={i} className="h-confetti ui-loop" style={s} />)}
        </span>
      )}
    </Stage>
  )
}

const DAYS = [38, 52, 44, 66, 58, 80, 94, 72, 88, 61, 76, 100]
const WEEKS = [
  { joins: 128, messages: 4210, hours: 96 },
  { joins: 174, messages: 5835, hours: 133 },
  { joins: 213, messages: 7402, hours: 168 },
]

function Activity() {
  const m = useMessages(homeMessages)
  const ref = useRef<HTMLDivElement>(null)
  const step = useStory(ref, WEEKS.length + 1, 2600)
  const week = WEEKS[(step + WEEKS.length - 1) % WEEKS.length]
  return (
    <Stage innerRef={ref} label={<><MoonStar className="h-3.5 w-3.5 text-white/35" /> {m("demo.stats.title")}</>}>
      <div className="grid grid-cols-3 gap-2">
        {(["joins", "messages", "hours"] as const).map(k => (
          <div key={k} className="rounded-xl bg-white/[0.04] px-2.5 py-2">
            <p className="truncate text-[11px] font-semibold text-white/45">{m(`demo.stats.${k}`)}</p>
            <Odometer value={week[k]} className="text-[17px] font-semibold text-white" />
          </div>
        ))}
      </div>
      <div aria-hidden className="mt-3 flex h-[92px] items-end gap-1.5">
        {DAYS.map((_, i) => {
          const h = DAYS[(i + step * 3) % DAYS.length]
          return (
            <span key={i} className="h-full flex-1 overflow-hidden rounded-[4px] bg-white/[0.03]">
              <span className="block h-full origin-bottom bg-gradient-to-t from-brand-700 to-brand-300 transition-transform duration-1000" style={{ transform: `scaleY(${h / 100})`, transitionDelay: `${i * 40}ms` }} />
            </span>
          )
        })}
      </div>
    </Stage>
  )
}

const DEMOS = [
  { id: "trap", Demo: Honeypot },
  { id: "welcome", Demo: Welcome },
  { id: "give", Demo: Giveaway },
  { id: "stats", Demo: Activity },
] as const

/** "While you're away": four looping examples of what the bot does on its own. */
export function DemosSection() {
  const m = useMessages(homeMessages)
  return (
    <>
      <SectionHead icon={<MoonStar className="h-6 w-6" />} title={m("demo.title")} subtitle={m("demo.subtitle")} />
      <div className="mx-auto mt-14 grid max-w-[1100px] gap-5 px-4 md:grid-cols-2">
        {DEMOS.map(({ id, Demo }, i) => (
          <BentoCard key={id} delay={(i % 2) * 0.1}>
            <Demo />
            <CardText title={m(`demo.${id}.title`)} text={m(`demo.${id}.text`)} />
          </BentoCard>
        ))}
      </div>
    </>
  )
}
