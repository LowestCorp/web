"use client"

import { Music } from "lucide-react"
import { fmtTime, img } from "@/lib/activity/state"
import type { Track } from "@/lib/activity/types"

export const iconBtn = "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white/70 hover:bg-white/15 disabled:opacity-30"
export const primary = "shrink-0 rounded-full bg-white px-4 py-2 text-sm font-semibold text-black transition hover:scale-105"
export const field = "w-full min-w-0 rounded-full bg-white/10 px-4 py-2 text-sm outline-none placeholder:text-white/40 focus:bg-white/15"
export const chip = (on: boolean) => `rounded-full px-3 py-1.5 text-sm transition ${on ? "bg-white text-black" : "bg-white/10 hover:bg-white/20"}`

export function Cover({ src, className = "" }: { src?: string | null; className?: string }) {
  const url = img(src)
  return (
    <div className={`relative shrink-0 overflow-hidden bg-white/10 ${className}`}>
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="" className="h-full w-full object-cover" draggable={false} />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-white/15 to-white/5">
          <Music className="h-1/3 w-1/3 text-white/50" />
        </div>
      )}
    </div>
  )
}

export function TrackRow({ t, onClick, right, note }: { t: Track; onClick?: () => void; right?: React.ReactNode; note?: string }) {
  return (
    <div
      onClick={onClick}
      className={`group flex items-center gap-3 rounded-xl p-2 transition hover:bg-white/10 ${onClick ? "cursor-pointer" : ""}`}
    >
      <Cover src={t.artwork} className="h-11 w-11 rounded-lg" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{t.title}</p>
        <p className="truncate text-xs text-white/60">{t.artist}</p>
        {note && <p className="truncate text-[11px] text-white/40">{note}</p>}
      </div>
      <span className="hidden text-xs tabular-nums text-white/50 min-[420px]:inline">{t.length ? fmtTime(t.length) : ""}</span>
      {right}
    </div>
  )
}
