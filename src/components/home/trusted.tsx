"use client"

import { useEffect, useRef, useState } from "react"
import { useActive } from "./motion"
import { AnimatePresence, motion } from "framer-motion"
import { Heart } from "lucide-react"
import { SectionHeading } from "@/components/site/reveal"
import { useLocale, useMessages } from "@/components/site/locale"
import { homeMessages } from "@/lib/i18n/areas/home"
import { site } from "@/lib/site"
import { cn } from "@/lib/utils"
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

const compact = (n: number) =>
  n >= 1000 ? `${(n / 1000).toFixed(n >= 10_000 ? 0 : 1).replace(/\.0$/, "")}k` : String(n)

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

/** Grupos de 3 (una grande y dos pequeñas, como bleed). */
function groups<T>(items: T[], size = 3) {
  const out: T[][] = []
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size))
  return out
}

function Card({ t, big }: { t: Testimonial; big?: boolean }) {
  const m = useMessages(homeMessages)
  return (
    <div
      className={cn(
        "lift group flex h-full flex-col overflow-hidden rounded-[28px] border border-white/[0.07] p-7",
        big ? "bg-gradient-to-br from-brand-500/[0.12] via-[#100d16] to-[#0c0a10] sm:p-9" : "bg-[#0f0d14]",
      )}
    >
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 bg-[radial-gradient(closest-side,rgba(124,92,191,0.25),transparent)] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
      <div className="relative flex items-center gap-4">
        <GuildAvatar name={t.name} icon={t.icon} size={big ? 64 : 56} />
        <div className="min-w-0 leading-tight">
          <p className="flex items-center gap-2 font-semibold text-white">
            <span className="truncate">{t.name}</span>
            {t.badge && <Badge type={t.badge} />}
          </p>
          <p className="mt-1 text-sm text-white/50">{m("members", { count: compact(t.members) })}</p>
        </div>
      </div>
      <p className={cn("relative mt-6 text-white/85", big ? "my-auto py-8 text-[21px] leading-[1.75] sm:text-[23px]" : "text-[16px] leading-[1.8]")}>
        &ldquo;{t.text}&rdquo;
      </p>
      <div className="relative mt-6 flex items-center justify-between gap-3">
        <div className="leading-tight">
          <p className="text-sm font-medium text-brand-200">{t.author}</p>
          <p className="mt-1 text-xs text-white/40">{t.role}</p>
        </div>
        {t.avatar && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={t.avatar} alt="" className="h-10 w-10 rounded-full object-cover opacity-80 ring-1 ring-white/10" loading="lazy" />
        )}
      </div>
    </div>
  )
}

function Testimonials({ list }: { list: Testimonial[] }) {
  const m = useMessages(homeMessages)
  const pages = groups(list)
  const [page, setPage] = useState(0)

  // Solo rota si hay más de un grupo; se para al pasar el ratón.
  const [paused, setPaused] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const running = useActive(ref)
  useEffect(() => {
    if (pages.length < 2 || paused || !running) return
    const id = setInterval(() => setPage(p => (p + 1) % pages.length), ROTATE_MS)
    return () => clearInterval(id)
  }, [pages.length, paused, running])

  const [first, ...rest] = pages[page] ?? []
  return (
    <div ref={ref} className="relative mx-auto mt-14 max-w-[1200px]" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <AnimatePresence mode="wait">
        <motion.div
          key={page}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className={cn("grid gap-5", rest.length && "lg:grid-cols-[1.1fr_1fr]")}
        >
          {first && <Card t={first} big />}
          {rest.length > 0 && (
            <div className="grid gap-5">
              {rest.map(t => <Card key={t.id} t={t} />)}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {pages.length > 1 && (
        <div className="mt-8 flex justify-center gap-2">
          {pages.map((_, i) => (
            <button
              key={i}
              onClick={() => setPage(i)}
              aria-label={m("trusted.page", { n: i + 1 })}
              className={cn("h-1.5 rounded-full transition-all duration-300", i === page ? "w-7 bg-brand-300" : "w-1.5 bg-white/20 hover:bg-white/40")}
            />
          ))}
        </div>
      )}
    </div>
  )
}

/** Sección "Loved and Trusted" de bleed: testimonios reales (/testimonial) o, si no hay, los servidores. */
export function TrustedSection() {
  const m = useMessages(homeMessages)
  const format = useLocale() === "es" ? "es-MX" : "en-US"
  const testimonials = useTestimonials()
  const guilds = useTopGuilds().slice(0, 6)
  if (testimonials === null) return null
  if (!testimonials.length && !guilds.length) return null

  return (
    <section className="relative px-5 py-24">
      <SectionHeading
        icon={<Heart className="h-6 w-6" />}
        title={m("trusted.title")}
        subtitle={testimonials.length ? undefined : m("trusted.subtitle")}
      />

      {testimonials.length ? (
        <Testimonials list={testimonials} />
      ) : (
        <div className="relative mx-auto mt-14 grid max-w-[1000px] gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {guilds.map((g, i) => (
            <motion.div
              key={g.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.7, delay: (i % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="lift group overflow-hidden rounded-[28px] border border-white/[0.07] bg-[#0f0d14] p-6"
            >
              <div className="relative flex items-center gap-4">
                <GuildAvatar name={g.name} icon={g.icon} size={56} />
                <div className="min-w-0 leading-tight">
                  <p className="flex items-center gap-2 font-semibold text-white">
                    <span className="truncate">{g.name}</span>
                    {g.badge && <Badge type={g.badge} />}
                  </p>
                  <p className="mt-1 text-sm text-white/50">{m("members", { count: g.members.toLocaleString(format) })}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </section>
  )
}
