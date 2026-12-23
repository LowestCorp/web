"use client"

import { useEffect, useState } from "react"
import { site } from "@/lib/site"
import { useLocale, useMessages } from "@/components/site/locale"
import { homeMessages } from "@/lib/i18n/areas/home"
import { Marquee } from "./marquee"

interface Guild {
  id: string
  name: string
  members: number
  icon: string | null
  badge?: "verified" | "partnered" | "discoverable" | null
}

const BADGE = {
  verified: { color: "#23a55a", glyph: "M8.5 12.5l2.3 2.3 4.7-5" },
  partnered: { color: "#5865f2", glyph: "M8 12h8M12 8v8" },
  discoverable: { color: "#eb459f", glyph: "M8.5 15.5v-3.5L12 9l3.5 3v3.5z" },
} as const

/** Insignia en forma de roseta, como las de Discord. */
export function Badge({ type }: { type: keyof typeof BADGE }) {
  const b = BADGE[type]
  const m = useMessages(homeMessages)
  return (
    <svg viewBox="0 0 24 24" className="h-[22px] w-[22px] shrink-0" aria-label={m(`badge.${type}`)}>
      <path
        fill={b.color}
        d="M12 1.6l2.3 1.7 2.8-.3 1.1 2.6 2.6 1.1-.3 2.8 1.7 2.3-1.7 2.3.3 2.8-2.6 1.1-1.1 2.6-2.8-.3L12 22.4l-2.3-1.7-2.8.3-1.1-2.6-2.6-1.1.3-2.8L1.8 12l1.7-2.3-.3-2.8 2.6-1.1 1.1-2.6 2.8.3z"
      />
      <path d={b.glyph} fill={type === "discoverable" ? "#fff" : "none"} stroke="#fff" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** Icono del servidor o, si no tiene, su inicial (como Discord). */
export function GuildAvatar({ name, icon, size = 64 }: { name: string; icon: string | null; size?: number }) {
  const style = { width: size, height: size }
  if (icon) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={icon} alt="" style={style} className="shrink-0 rounded-full object-cover ring-1 ring-white/10" loading="lazy" />
  }
  const initials = name.split(/\s+/).map(w => w[0]).join("").slice(0, 3) || "?"
  return (
    <span style={{ ...style, fontSize: size * 0.32 }} className="grid shrink-0 place-items-center rounded-full bg-[#1e1b26] font-semibold text-white/80 ring-1 ring-white/10">
      {initials}
    </span>
  )
}

let request: Promise<Guild[]> | null = null

/** Servidores que usan el bot (de /guilds/top); una sola petición para toda la página. */
export function useTopGuilds() {
  const [guilds, setGuilds] = useState<Guild[]>([])

  useEffect(() => {
    request ??= fetch(`${site.api}/guilds/top`)
      .then(r => (r.ok ? r.json() : []))
      .then(d => (Array.isArray(d) ? d : []))
      .catch(() => [])
    request.then(d => {
      if (!d.length) request = null
      setGuilds(d)
    })
  }, [])

  return guilds
}

/** Cinta con los servidores que usan el bot, como la de bleed. */
export function ServerMarquee() {
  const guilds = useTopGuilds()

  const m = useMessages(homeMessages)
  const format = useLocale() === "es" ? "es-MX" : "en-US"

  if (!guilds.length) return <div className="h-[104px]" />

  // Con pocos servidores se repiten para que la cinta llene la pantalla.
  const list = Array.from({ length: Math.max(1, Math.ceil(8 / guilds.length)) }, () => guilds).flat()

  return (
    <div className="relative mx-auto w-full max-w-[1150px] px-5 py-6">
      <Marquee speed={Math.max(40, list.length * 3.2)} className="[mask-image:linear-gradient(90deg,transparent,black_6%,black_94%,transparent)]">
        {list.map((g, i) => (
          <div key={`${g.id}-${i}`} className="flex shrink-0 items-center gap-5 pr-10">
            <GuildAvatar name={g.name} icon={g.icon} size={64} />
            <div className="leading-tight">
              <p className="flex items-center gap-2 text-[17px] font-semibold text-white">
                <span className="max-w-[220px] truncate">{g.name}</span>
                {g.badge && <Badge type={g.badge} />}
              </p>
              <p className="mt-1 text-[14px] text-white/55">{m("members", { count: g.members.toLocaleString(format) })}</p>
            </div>
          </div>
        ))}
      </Marquee>
    </div>
  )
}
