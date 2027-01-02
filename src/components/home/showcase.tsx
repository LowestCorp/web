"use client"

import { useRef } from "react"
import { BarChart3, Check, Eye, Gift, Hash, Headphones, Music2, Plus, ScrollText, ShieldCheck, SmilePlus, Star, Ticket, Volume2 } from "lucide-react"
import { useMessages } from "@/components/site/locale"
import { BotAvatar, useSite } from "@/components/site/settings"
import { homeMessages } from "@/lib/i18n/areas/home"
import { useLive } from "@/lib/site/live"
import { Scene } from "@/components/kit/scene"
import { useStory } from "./story"

type Key = keyof typeof homeMessages.en

const chips: { icon: typeof Eye; label: string; key?: Key; at: string }[] = [
  { icon: ShieldCheck, label: "antinuke", at: "left-2 top-[9%]" },
  { icon: Headphones, label: "voicemaster", at: "left-14 top-[27%]" },
  { icon: Music2, label: "last.fm", at: "left-0 top-[45%]" },
  { icon: Ticket, label: "tickets", key: "chips.tickets", at: "left-12 top-[63%]" },
  { icon: Star, label: "starboard", at: "left-3 top-[81%]" },
  { icon: Gift, label: "giveaways", key: "chips.giveaways", at: "right-3 top-[9%]" },
  { icon: BarChart3, label: "levels", key: "chips.levels", at: "right-14 top-[27%]" },
  { icon: SmilePlus, label: "reaction roles", key: "chips.reactionRoles", at: "right-0 top-[45%]" },
  { icon: ScrollText, label: "logging", key: "chips.logging", at: "right-12 top-[63%]" },
  { icon: Eye, label: "snipe", at: "right-3 top-[81%]" },
]

function Message({ name, bot, avatar, children }: { name: string; bot?: boolean; avatar: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex gap-3">
      {avatar}
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 text-[13.5px] font-semibold leading-5">
          <span className={bot ? "text-brand-200" : "text-white"}>{name}</span>
          {bot && <span className="rounded bg-[#5865f2] px-1 py-px text-[9.5px] font-bold leading-[13px] text-white">APP</span>}
        </p>
        {children}
      </div>
    </div>
  )
}

const embed = "mt-1.5 max-w-[420px] rounded-lg border-l-[3px] border-brand-400 bg-white/[0.045] px-3.5 py-3"

/** Product shot: a Discord-style chat built in HTML. The stats reply uses live numbers. */
export function Showcase() {
  const m = useMessages(homeMessages)
  const site = useSite()
  const { data } = useLive()
  const format = "en-US"
  const bot = <BotAvatar size={36} />
  const you = <span className="h-9 w-9 shrink-0 rounded-full bg-gradient-to-br from-brand-200 to-brand-600" />
  const command = (text: string) => <p translate="no" className="mt-0.5 font-mono text-[13px] text-white/80">{text}</p>
  const chat = useRef<HTMLDivElement>(null)
  // 1 you ask, 2 typing, 3-5 steps tick, 6 you ask again, 7 typing, 8+ numbers.
  const step = useStory(chat, 13, 750)
  const line = (on: boolean) => ({ className: "h-line", "data-on": on || undefined })
  const typing = (on: boolean) => on && (
    <span aria-hidden className="h-typing ui-loop absolute mt-2 flex gap-1"><i /><i /><i /></span>
  )

  return (
    <Scene className="relative mx-auto max-w-[1200px] px-4">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-[420px] max-w-[900px] bg-[radial-gradient(closest-side,rgba(124,92,191,0.38),transparent)]" />
      <div className="hidden xl:block" aria-hidden>
        {chips.map((c, i) => (
          <span key={c.label} className={`h-float ui-loop absolute z-10 flex items-center gap-2.5 rounded-2xl bg-[#171226] px-3 py-2 font-mono text-[12.5px] text-white/85 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08),0_14px_30px_-14px_rgba(0,0,0,0.9)] ${c.at}`} style={{ animationDelay: `${(i % 5) * -1.2}s` }}>
            <span className="grid h-6 w-6 place-items-center rounded-lg bg-brand-500/25 text-brand-200">
              <c.icon className="h-3.5 w-3.5" />
            </span>
            {c.key ? m(c.key) : c.label}
          </span>
        ))}
      </div>

      <div className="ui-hairline relative mx-auto max-w-[820px] overflow-hidden rounded-[22px] bg-[#0f0c18] text-left shadow-[0_-20px_90px_-40px_rgba(155,127,224,0.75),0_40px_80px_-40px_rgba(0,0,0,0.9)] md:rounded-[28px]">
        <div className="flex h-11 items-center gap-2 border-b border-white/[0.07] px-4 text-[13px] font-semibold text-white/80">
          <span aria-hidden className="mr-2 flex gap-1.5">
            <i className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <i className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <i className="h-2.5 w-2.5 rounded-full bg-white/15" />
          </span>
          <Hash className="h-4 w-4 text-white/40" /> {m("shot.channel")}
        </div>
        <div className="grid md:grid-cols-[190px_1fr]">
          <aside aria-hidden className="hidden border-r border-white/[0.06] bg-black/20 p-3 text-[13px] text-white/45 md:block">
            <p className="px-2 text-[10.5px] font-semibold uppercase tracking-wider text-white/30">{m("shot.text")}</p>
            {[m("shot.channel"), m("shot.music"), m("shot.logs")].map((c, i) => (
              <p key={c} className={`mt-1 flex items-center gap-2 rounded-lg px-2 py-1.5 ${i === 0 ? "bg-white/[0.07] text-white" : ""}`}>
                <Hash className="h-3.5 w-3.5" /> {c}
              </p>
            ))}
            <p className="mt-4 px-2 text-[10.5px] font-semibold uppercase tracking-wider text-white/30">{m("voice.channels")}</p>
            <p className="mt-1 flex items-center gap-2 px-2 py-1.5"><Plus className="h-3.5 w-3.5" /> Join to Create</p>
            <p className="flex items-center gap-2 px-2 py-1.5 text-white/75"><Volume2 className="h-3.5 w-3.5" /> {m("shot.room")}</p>
          </aside>
          <div ref={chat} className="min-w-0 space-y-4 p-4 md:p-5">
            <div {...line(step >= 1)}>
              <Message name={m("shot.you")} avatar={you}>{command(",voicemaster setup")}</Message>
            </div>
            <div {...line(step >= 2)}>
              <Message name={site.name} bot avatar={bot}>
                {typing(step === 2)}
                <div className={`${embed} h-line`} data-on={step >= 3 || undefined}>
                  {[m("voice.step.server"), m("voice.step.channels"), m("voice.step.done")].map((s, i) => (
                    <p key={s} data-on={step >= 3 + i || undefined} className="h-line flex items-center gap-2 py-0.5 text-[13px] text-white/80">
                      <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-emerald-400/20 text-emerald-300"><Check className="h-2.5 w-2.5" /></span>
                      {s}
                    </p>
                  ))}
                </div>
              </Message>
            </div>
            {data && (
              <>
                <div {...line(step >= 6)}><Message name={m("shot.you")} avatar={you}>{command(",botinfo")}</Message></div>
                <div {...line(step >= 7)}><Message name={site.name} bot avatar={bot}>
                  {typing(step === 7)}
                  <div data-on={step >= 8 || undefined} className={`${embed} h-line grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-4`}>
                    {[
                      [m("shot.servers"), data.servers.toLocaleString(format)],
                      [m("shot.users"), data.users.toLocaleString(format)],
                      ["Shards", `${data.shardsOnline}/${data.shards}`],
                      [m("shot.latency"), `${Math.round(data.latency)} ms`],
                    ].map(([label, value]) => (
                      <p key={label} className="min-w-0">
                        <span className="block truncate text-[11px] font-semibold text-white/45">{label}</span>
                        <span className="text-[15px] font-semibold tabular-nums text-white">{value}</span>
                      </p>
                    ))}
                  </div>
                </Message></div>
              </>
            )}
            <div aria-hidden className="flex items-center gap-2.5 rounded-xl bg-white/[0.045] px-3.5 py-2.5 text-[13px] text-white/35">
              <Plus className="h-4 w-4" /> {m("shot.message", { channel: m("shot.channel") })}
            </div>
          </div>
        </div>
      </div>
    </Scene>
  )
}
