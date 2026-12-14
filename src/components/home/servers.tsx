"use client"

import { useEffect, useState } from "react"
import { site } from "@/lib/site"
import { compact } from "@/lib/api/live"
import { Marquee } from "./marquee"

interface Guild {
  id: string
  name: string
  members: number
  icon: string
}

/** Comunidades grandes que usan el bot (de /guilds/top). Si no hay, no se muestra. */
export function ServerMarquee() {
  const [guilds, setGuilds] = useState<Guild[]>([])

  useEffect(() => {
    fetch(`${site.api}/guilds/top`)
      .then(r => (r.ok ? r.json() : []))
      .then(d => Array.isArray(d) && setGuilds(d))
      .catch(() => {})
  }, [])

  if (guilds.length < 3) return null

  return (
    <div className="mx-auto max-w-6xl px-5 py-6">
      <Marquee speed={50}>
        {guilds.map(g => (
          <div key={g.id} className="flex shrink-0 items-center gap-3 rounded-full py-1 pr-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={g.icon} alt="" className="h-10 w-10 rounded-full ring-1 ring-white/10" loading="lazy" />
            <div className="leading-tight">
              <p className="max-w-[160px] truncate text-sm font-medium text-white/85">{g.name}</p>
              <p className="text-xs text-white/40">{compact(g.members)} members</p>
            </div>
          </div>
        ))}
      </Marquee>
    </div>
  )
}
