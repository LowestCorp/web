"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { getShards, getTotalStats } from "@/lib/api/shards"
import { Catalog } from "@/lib/api/commands"
import staticCatalog from "@/data/commands.json"
import { site } from "@/lib/site"

const catalog = staticCatalog as Catalog

const BLURBS: Record<string, string> = {
  moderation: "Bans, timeouts, warns, purges and a case log that keeps your staff accountable.",
  utility: "Avatars, banners, server info, name history, embeds and the everyday tools.",
  music: "Queue, filters, lyrics and playlists without leaving the voice channel.",
  lastfm: "Now playing, charts, crowns and who-knows for your whole server.",
  config: "Welcome, goodbye and boost messages, custom prefix and bot profile.",
  security: "AutoMod rules and anti-bot protection that stay out of your way.",
  information: "Help menu, latency, bot stats and invite links.",
  fun: "8ball, coinflips and the small stuff that keeps chat alive.",
  socials: "See what your friends are listening to on Spotify.",
  giveaways: "Run giveaways with timers, rerolls and multiple winners.",
}

const testimonials = [
  { user: "dupression", text: "super awesome bot great community, active updates & fixes, bugs are caught within 5 minutes of contacting any support member" },
  { user: "aq.17d", text: "lowest is a very simple and easy to use bot especially its utilities and how those utilities doesn't need any sorts of documentations for their commands." },
  { user: "rexduct", text: "Great bot I really like it, helps alot great support and easy to use. Im currently using it in 10 of my servers" },
  { user: "Yoru", text: "The best free bot for moderation" },
  { user: "vwka", text: "10 out of 10 ngl ts is fire and free thx for this" },
  { user: "s6th", text: "I enjoy lowest and I hope lowest will last forever." },
]

const fmt = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}K` : String(n))

/** Vista previa de una respuesta del bot en Components V2. */
function HelpPreview() {
  const modules = catalog.categories.slice(0, 6)
  return (
    <div className="relative">
      <div className="absolute -inset-6 glow-orb opacity-70" />
      <div className="relative rounded-2xl border border-white/[0.08] bg-[#1a1a1f]/90 p-4 shadow-2xl shadow-black/60 backdrop-blur">
        <div className="flex gap-3">
          <Image src="/lowest.png" alt="" width={40} height={40} className="h-10 w-10 rounded-full bg-brand-900" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-sm">
              <span className="font-medium text-brand-200">lowest</span>
              <span className="rounded bg-[#5865f2] px-1 text-[10px] font-semibold leading-4 text-white">APP</span>
              <span className="text-xs text-white/30">Today at 4:20 PM</span>
            </div>

            {/* Container V2 */}
            <div className="mt-1.5 overflow-hidden rounded-lg border-l-4 border-brand-500 bg-[#2b2d31] p-3.5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-display text-base font-semibold">lowest</p>
                  <p className="text-[11px] text-white/45">a versatile bot for your community</p>
                  <p className="mt-2 text-[13px] text-white/80">
                    <span className="text-brand-300">✓</span> <b>{catalog.total}</b> commands across <b>{catalog.categories.length}</b> modules
                  </p>
                  <p className="text-[13px] text-white/70">
                    Use <code className="rounded bg-black/30 px-1 text-[12px]">,help &lt;command&gt;</code> for details
                  </p>
                </div>
                <Image src="/lowest.png" alt="" width={56} height={56} className="h-14 w-14 shrink-0 rounded-lg" />
              </div>
              <div className="my-3 h-px bg-white/[0.07]" />
              <p className="text-[12.5px] leading-relaxed text-white/70">
                {modules.map((m, i) => (
                  <span key={m.id}>
                    <b className="text-white/90">{m.label}</b> <code className="rounded bg-black/30 px-1 text-[11px]">{m.commands.length}</code>
                    {i < modules.length - 1 && <span className="text-white/30"> · </span>}
                  </span>
                ))}
              </p>
              <div className="mt-3 flex items-center justify-between rounded-md border border-white/[0.06] bg-[#1e1f22] px-3 py-2 text-[13px] text-white/45">
                Browse a category…
                <span className="text-white/30">⌄</span>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {["Commands", "Website", "Support"].map(b => (
                  <span key={b} className="inline-flex items-center gap-1 rounded-md bg-[#4e5058] px-3 py-1.5 text-[12px] font-medium">
                    {b} <ArrowUpRight className="h-3 w-3 opacity-60" />
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Home() {
  const [stats, setStats] = useState<{ servers: number; users: number } | null>(null)

  useEffect(() => {
    getShards()
      .then(shards => {
        const t = getTotalStats(shards)
        setStats({ servers: t.servers, users: t.users })
      })
      .catch(() => setStats(null))
  }, [])

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[700px] grid-bg" />
      <SiteHeader />

      {/* Hero */}
      <section className="relative z-10 mx-auto grid max-w-6xl items-center gap-14 px-5 pb-20 pt-14 md:grid-cols-[1.05fr_1fr] md:pt-24">
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-400/25 bg-brand-500/10 px-3 py-1 text-xs text-brand-200">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-300" /> free · prefix &amp; slash · components v2
          </span>
          <h1 className="mt-6 font-display text-5xl font-semibold leading-[1.02] tracking-tight md:text-[68px]">
            Run your server
            <br />
            <span className="text-gradient">from the lowest.</span>
          </h1>
          <p className="mt-6 max-w-md text-[15px] leading-relaxed text-white/55">
            Moderation, music, last.fm, voicemaster, tickets and more, in one bot that answers in clean, modern
            messages. Free to use.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={site.invite}
              className="group inline-flex items-center gap-2 rounded-xl bg-brand-500 px-5 py-3 text-sm font-medium shadow-[0_0_0_1px_rgba(196,181,253,0.25),0_12px_32px_-10px_rgba(124,92,191,0.9)] transition hover:bg-brand-400"
            >
              Add to Discord <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/commands"
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-5 py-3 text-sm text-white/80 transition hover:border-white/20 hover:bg-white/[0.03]"
            >
              Browse commands
            </Link>
          </div>

          <dl className="mt-12 flex gap-10">
            {[
              { k: "servers", v: stats ? fmt(stats.servers) : "—" },
              { k: "users", v: stats ? fmt(stats.users) : "—" },
              { k: "commands", v: String(catalog.total) },
            ].map(s => (
              <div key={s.k}>
                <dd className="font-display text-3xl font-semibold tabular-nums">{s.v}</dd>
                <dt className="mt-1 text-xs uppercase tracking-[0.14em] text-white/35">{s.k}</dt>
              </div>
            ))}
          </dl>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}>
          <HelpPreview />
        </motion.div>
      </section>

      {/* Módulos */}
      <section className="relative z-10 border-t border-white/[0.05]">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-brand-300">Modules</p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight md:text-4xl">Everything, already built in.</h2>
            </div>
            <Link href="/commands" className="text-sm text-white/50 transition hover:text-white">
              See all {catalog.total} commands →
            </Link>
          </div>

          <div className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-white/[0.06] bg-white/[0.06] sm:grid-cols-2 lg:grid-cols-3">
            {catalog.categories.map(c => (
              <div key={c.id}>
                <Link href={`/commands?category=${c.id}`} className="group flex h-full flex-col bg-[#09080e] p-6 transition-colors hover:bg-[#0e0c15]">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-semibold">{c.label}</h3>
                    <span className="font-mono text-xs text-brand-300">{c.commands.length}</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-white/45">{BLURBS[c.id] ?? `${c.commands.length} commands.`}</p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {c.commands.slice(0, 4).map(cmd => (
                      <span key={cmd.name} className="rounded-md bg-white/[0.04] px-1.5 py-0.5 font-mono text-[11px] text-white/55">
                        ,{cmd.name}
                      </span>
                    ))}
                  </div>
                </Link>
              </div>
            ))}
            <Link
              href="/commands"
              className="group flex items-center justify-between bg-gradient-to-br from-brand-800/40 to-[#09080e] p-6 transition-colors hover:from-brand-700/40 sm:col-span-2"
            >
              <div>
                <h3 className="font-display text-lg font-semibold">Browse every command</h3>
                <p className="mt-1 text-sm text-white/45">Search, filter by prefix or slash, copy examples.</p>
              </div>
              <ArrowRight className="h-5 w-5 text-brand-300 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* Pasos */}
      <section className="relative z-10 border-t border-white/[0.05]">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 md:grid-cols-3">
          {[
            { n: "01", t: "Invite", d: "Add lowest with one click. Slash commands show up right away." },
            { n: "02", t: "Make it yours", d: "Pick a prefix with ,prefix set and turn on the systems you need." },
            { n: "03", t: "Run ,help", d: "A menu with every module, plus a card for each command with syntax and examples." },
          ].map(s => (
            <div key={s.n}>
              <span className="font-mono text-xs text-brand-300">{s.n}</span>
              <h3 className="mt-3 font-display text-xl font-semibold">{s.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/50">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Opiniones */}
      <section className="relative z-10 border-t border-white/[0.05]">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <h2 className="font-display text-3xl font-semibold tracking-tight">What people say</h2>
          <div className="mt-10 columns-1 gap-4 sm:columns-2 lg:columns-3">
            {testimonials.map(t => (
              <figure key={t.user} className="mb-4 break-inside-avoid rounded-xl border border-white/[0.06] bg-white/[0.02] p-5">
                <blockquote className="text-sm leading-relaxed text-white/70">“{t.text}”</blockquote>
                <figcaption className="mt-3 text-xs text-brand-300">@{t.user}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 px-5 pb-24">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl border border-brand-400/20 bg-gradient-to-br from-brand-800/60 via-[#0e0b16] to-[#0e0b16] px-8 py-14 md:px-14">
          <div className="absolute -right-24 -top-24 h-72 w-72 glow-orb" />
          <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div>
              <h2 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">Ready when you are.</h2>
              <p className="mt-2 text-white/55">Free to use. Takes ten seconds to add.</p>
            </div>
            <Link href={site.invite} className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-medium text-black transition hover:bg-brand-100">
              Add lowest <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  )
}
