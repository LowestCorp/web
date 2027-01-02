"use client"

import { useEffect, useRef, useState } from "react"
import { Heart } from "lucide-react"
import { useMessages } from "@/components/site/locale"
import { homeMessages } from "@/lib/i18n/areas/home"
import { site } from "@/lib/site/config"
import { cn } from "@/lib/utils"
import { Band } from "@/components/kit/band"
import { BentoCard, SpotCard } from "@/components/kit/card"
import { SectionHead } from "@/components/kit/headings"
import { useActive } from "@/components/kit/lite"
import { Badge, GuildAvatar, useTopGuilds } from "./servers"

interface Testimonial {
  id: string
  name: string
  icon: string | null
  members: number
  badge?: "verified" | "partnered" | null
  author: string
  avatar: string | null
  role: string
  text: string
}

const ROTATE_MS = 9000

function useTestimonials() {
  const [list, setList] = useState<Testimonial[] | null>(null)
  useEffect(() => {
    fetch(`${site.api}/testimonials`)
      .then(r => (r.ok ? r.json() : []))
      .then(d => setList(Array.isArray(d) ? d : []))
      .catch(() => setList([]))
  }, [])
  return list
}

function Server({ g, size }: { g: { name: string; icon: string | null; members: number; badge?: "verified" | "partnered" | "discoverable" | null }; size: number }) {
  const m = useMessages(homeMessages)
  const format = "en-US"
  return (
    <div className="flex items-center gap-4">
      <GuildAvatar name={g.name} icon={g.icon} size={size} />
      <div className="min-w-0 leading-tight">
        <p className="flex items-center gap-2 font-semibold text-white">
          <span className="truncate">{g.name}</span>
          {g.badge && <Badge type={g.badge} />}
        </p>
        <p className="mt-1 text-sm text-white/50">{m("members", { count: g.members.toLocaleString(format) })}</p>
      </div>
    </div>
  )
}

function Quote({ t, big }: { t: Testimonial; big?: boolean }) {
  return (
    <SpotCard
      className={cn("flex h-full flex-col p-7", big && "md:p-10")}
      style={big ? { backgroundImage: "radial-gradient(120% 90% at 0% 0%, rgba(124,92,191,0.22), transparent 60%)" } : undefined}
    >
      <Server g={t} size={big ? 64 : 52} />
      <p className={cn("mt-6 break-words text-white/85", big ? "my-auto py-6 text-[18px] leading-[1.75] md:text-[21px]" : "text-[15px] leading-[1.75]")}>
        <span aria-hidden className="text-brand-300">“</span>
        {big
          ? t.text.split(" ").map((w, i) => <span key={i} className="h-word ui-loop" style={{ animationDelay: `${Math.min(i, 60) * 35}ms` }}>{w} </span>)
          : t.text}
        <span aria-hidden className="text-brand-300">”</span>
      </p>
      <div className="mt-6 flex items-center justify-between gap-3 border-t border-white/[0.07] pt-5">
        <div className="min-w-0 leading-tight">
          <p className="truncate text-sm font-semibold text-brand-200">{t.author}</p>
          <p className="mt-1 text-xs text-white/40">{t.role}</p>
        </div>
        {t.avatar && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={t.avatar} alt="" width={40} height={40} className="h-10 w-10 rounded-full object-cover ring-1 ring-white/10" loading="lazy" />
        )}
      </div>
    </SpotCard>
  )
}

function Testimonials({ list }: { list: Testimonial[] }) {
  const m = useMessages(homeMessages)
  const pages: Testimonial[][] = []
  for (let i = 0; i < list.length; i += 3) pages.push(list.slice(i, i + 3))
  const [page, setPage] = useState(0)
  const [paused, setPaused] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const active = useActive(ref)

  useEffect(() => {
    if (pages.length < 2 || paused || !active) return
    const id = setInterval(() => setPage(p => (p + 1) % pages.length), ROTATE_MS)
    return () => clearInterval(id)
  }, [pages.length, paused, active])

  const [first, ...rest] = pages[page % pages.length] ?? []
  return (
    <div
      ref={ref}
      className="mx-auto mt-14 max-w-[1100px] px-4"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div key={page} className={cn("h-quote grid gap-5", rest.length ? "lg:grid-cols-[1.15fr_1fr]" : "mx-auto max-w-[720px]")}>
        {first && <Quote t={first} big />}
        {rest.length > 0 && <div className="grid gap-5">{rest.map(t => <Quote key={t.id} t={t} />)}</div>}
      </div>
      {pages.length > 1 && (
        <div className="mt-6 flex justify-center">
          {pages.map((_, i) => (
            <button key={i} type="button" onClick={() => setPage(i)} aria-label={m("trusted.page", { n: i + 1 })} aria-current={i === page} className="grid h-8 min-w-8 place-items-center px-1">
              {i === page ? (
                <span className="h-1.5 w-7 overflow-hidden rounded-full bg-white/15">
                  <span key={`${page}-${paused}`} className={cn("block h-full origin-left bg-brand-200", active && !paused && "h-timer ui-loop")} style={{ animationDuration: `${ROTATE_MS}ms` }} />
                </span>
              ) : (
                <span className="h-2 w-2 rounded-full bg-white/25" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

/** Renders its own band so nothing is left behind when there is no data. */
export function TrustedSection() {
  const m = useMessages(homeMessages)
  const testimonials = useTestimonials()
  const guilds = useTopGuilds().slice(0, 6)
  if (testimonials === null) return null
  if (!testimonials.length && !guilds.length) return null

  return (
    <Band tone="sky">
      <SectionHead icon={<Heart className="h-6 w-6" />} title={m("trusted.title")} subtitle={testimonials.length ? undefined : m("trusted.subtitle")} />
      {testimonials.length ? (
        <Testimonials list={testimonials} />
      ) : (
        <div className="mx-auto mt-14 grid max-w-[1100px] gap-4 px-4 sm:grid-cols-2 lg:grid-cols-3">
          {guilds.map((g, i) => (
            <BentoCard key={g.id} delay={(i % 3) * 0.08} cardClassName="p-6">
              <span aria-hidden className="h-shine ui-loop" style={{ animationDelay: `${i * 0.7}s` }} />
              <div className="h-float ui-loop" style={{ animationDelay: `${i * -1.1}s` }}>
                <Server g={g} size={56} />
              </div>
            </BentoCard>
          ))}
        </div>
      )}
    </Band>
  )
}
