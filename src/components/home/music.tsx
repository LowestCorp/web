"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { Disc3, Music2, Pause, SkipForward } from "lucide-react"
import { SectionHeading } from "@/components/site/reveal"
import { Card, CardText, MorePill } from "./bits"

function Wave() {
  const bars = Array.from({ length: 42 }, (_, i) => i)
  return (
    <div className="relative mx-auto flex h-[200px] items-center justify-center gap-[5px] px-6">
      <span className="absolute top-3 font-mono text-xs text-brand-200">8D</span>
      <span className="absolute bottom-3 font-mono text-xs text-white/40">ON</span>
      <div className="absolute inset-y-6 left-1/2 w-px bg-brand-200/70 shadow-[0_0_14px_rgba(196,181,253,0.9)]" />
      {bars.map(i => (
        <motion.span
          key={i}
          className="w-[2px] rounded-full bg-brand-200/60"
          animate={{ height: [12, 20 + ((i * 37) % 90), 12] }}
          transition={{ duration: 1.2 + (i % 5) * 0.15, repeat: Infinity, ease: "easeInOut", delay: (i % 7) * 0.1 }}
        />
      ))}
    </div>
  )
}

function NowPlaying() {
  const [p, setP] = useState(0.2)
  useEffect(() => {
    const t = setInterval(() => setP(v => (v >= 1 ? 0 : v + 0.01)), 120)
    return () => clearInterval(t)
  }, [])
  const queue = [
    { t: "Midnight City", a: "M83", d: "4:03" },
    { t: "Nights", a: "Frank Ocean", d: "5:07" },
    { t: "Redbone", a: "Childish Gambino", d: "5:26" },
  ]
  return (
    <div className="px-7 pb-8">
      <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-3">
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-brand-400 to-brand-800">
            <Disc3 className="h-6 w-6 animate-spin text-white/80 [animation-duration:4s]" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">
              Blinding Lights <span className="text-white/40">The Weeknd</span>
            </p>
            <div className="mt-2 flex items-center gap-2">
              <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full bg-brand-300 transition-[width] duration-100" style={{ width: `${p * 100}%` }} />
              </div>
              <span className="font-mono text-[10px] text-white/40">3:20</span>
            </div>
          </div>
          <Pause className="h-4 w-4 text-white/60" />
          <SkipForward className="h-4 w-4 text-white/60" />
        </div>
      </div>
      <div className="mt-2 space-y-1">
        {queue.map((q, i) => (
          <div key={q.t} className="flex items-center gap-3 rounded-lg px-3 py-2 text-xs" style={{ opacity: 0.8 - i * 0.2 }}>
            <span className="font-mono text-white/30">{i + 1}</span>
            <span className="flex-1 truncate text-white/70">
              {q.t} <span className="text-white/35">{q.a}</span>
            </span>
            <span className="font-mono text-white/30">{q.d}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function Pulse({ color, label }: { color: string; label: string }) {
  return (
    <div className="relative mx-auto grid h-[180px] place-items-center">
      {[0, 1, 2].map(i => (
        <motion.span
          key={i}
          className="absolute h-24 w-24 rounded-full border"
          style={{ borderColor: color }}
          animate={{ scale: [1, 2.2], opacity: [0.5, 0] }}
          transition={{ duration: 3, repeat: Infinity, delay: i, ease: "easeOut" }}
        />
      ))}
      <div className="absolute h-px w-[70%] bg-gradient-to-r from-transparent via-white/15 to-transparent" />
      <div className="relative grid h-16 w-16 place-items-center rounded-full font-display text-lg font-bold text-black" style={{ background: color, boxShadow: `0 0 40px ${color}` }}>
        {label}
      </div>
    </div>
  )
}

export function MusicSection() {
  return (
    <section className="mx-auto max-w-5xl px-5 py-24">
      <SectionHeading
        icon={<Music2 className="h-5 w-5" />}
        title="*Music* and *Last.fm*, built in"
        subtitle="High quality playback with filters, plus everything you love about last.fm."
      />
      <div className="mt-16 grid gap-5 md:grid-cols-2">
        <Card className="md:row-span-2">
          <CardText title="Audio filters" text="Nightcore, bassboost, 8D and more, applied live while the queue keeps playing." />
          <Wave />
        </Card>
        <Card delay={0.1}>
          <CardText title="Player & queue" text="Play from search or links, manage the queue and save playlists." />
          <NowPlaying />
        </Card>
        <Card delay={0.15}>
          <CardText title="Last.fm" text="Now playing, charts, crowns and who-knows for your whole server." />
          <Pulse color="#d51007" label="fm" />
        </Card>
      </div>
      <MorePill count="30+" href="/commands?category=music" />
    </section>
  )
}
