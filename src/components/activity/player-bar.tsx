"use client"

import { useState } from "react"
import { ListMusic, Mic2, Pause, Play, Repeat, Repeat1, Shuffle, SkipBack, SkipForward, Volume1, Volume2, VolumeX } from "lucide-react"
import type { ActivityApi } from "@/lib/activity/use-activity"
import { fmtTime } from "@/lib/activity/state"
import { Cover } from "./parts"
import { useMessages } from "@/components/site/locale"
import { activityMessages } from "@/lib/i18n/areas/activity"

function Btn({ on, children, label, ...p }: { on?: boolean; label: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      aria-label={label}
      title={label}
      {...p}
      className={`flex h-8 w-8 items-center justify-center rounded-full transition hover:bg-white/10 ${on ? "text-[var(--accent)]" : "text-white/80"} ${p.className ?? ""}`}
    >
      {children}
    </button>
  )
}

export function PlayerBar({ api, onLyrics, onQueue }: { api: ActivityApi; onLyrics: () => void; onQueue: () => void }) {
  const { state: s, position, control } = api
  const t = useMessages(activityMessages)
  const cur = s.current
  const [drag, setDrag] = useState<number | null>(null)
  const shown = drag ?? position
  const len = cur?.length ?? 0
  const VolIcon = s.volume === 0 ? VolumeX : s.volume < 50 ? Volume1 : Volume2

  return (
    <div className="shrink-0 border-t border-white/10 bg-black/40 px-3 py-2 pb-[calc(0.5rem+var(--discord-safe-area-inset-bottom,env(safe-area-inset-bottom,0px)))] backdrop-blur-xl sm:px-5">
      <div className="mx-auto grid max-w-5xl grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 items-center gap-3">
          <Cover src={cur?.artwork} className="h-11 w-11 rounded-lg" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{cur?.title ?? t("player.nothing")}</p>
            <p className="truncate text-xs text-white/60">{cur?.artist ?? t("player.pickSong")}</p>
          </div>
        </div>

        <div className="order-3 col-span-2 flex flex-col items-center gap-1 sm:order-none sm:col-span-1">
          <div className="flex items-center gap-1">
            <Btn label={t("player.shuffle")} on={s.shuffle} onClick={() => control("shuffle")}><Shuffle className="h-4 w-4" /></Btn>
            <Btn label={t("player.previous")} onClick={() => control("previous")}><SkipBack className="h-4 w-4 fill-current" /></Btn>
            <button
              aria-label={s.paused ? t("player.play") : t("player.pause")}
              onClick={() => control(s.paused ? "resume" : "pause")}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-black transition hover:scale-105"
            >
              {s.paused || !cur ? <Play className="h-4 w-4 fill-current" /> : <Pause className="h-4 w-4 fill-current" />}
            </button>
            <Btn label={t("player.next")} onClick={() => control("skip")}><SkipForward className="h-4 w-4 fill-current" /></Btn>
            <Btn label={t("player.repeat")} on={s.loop !== "off"} onClick={() => control("loop")}>
              {s.loop === "track" ? <Repeat1 className="h-4 w-4" /> : <Repeat className="h-4 w-4" />}
            </Btn>
          </div>
          <div className="flex w-full items-center gap-2 text-[11px] tabular-nums text-white/60">
            <span className="w-9 text-right">{fmtTime(shown)}</span>
            <input
              type="range" min={0} max={Math.max(len, 1)} step={1000} value={Math.min(shown, Math.max(len, 1))}
              disabled={!cur}
              aria-label={t("player.progress")}
              onChange={(e) => setDrag(Number(e.target.value))}
              onPointerUp={(e) => { if (drag != null) control("seek", Number((e.target as HTMLInputElement).value)); setDrag(null) }}
              onKeyUp={(e) => { if (drag != null) control("seek", Number((e.target as HTMLInputElement).value)); setDrag(null) }}
              className="h-1 flex-1 cursor-pointer accent-[var(--accent)]"
            />
            <span className="w-9">-{fmtTime(Math.max(0, len - shown))}</span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-1">
          <Btn label={t("player.lyrics")} onClick={onLyrics}><Mic2 className="h-4 w-4" /></Btn>
          <Btn label={t("player.queue")} onClick={onQueue}><ListMusic className="h-4 w-4" /></Btn>
          <VolIcon className="ml-1 hidden h-4 w-4 text-white/70 sm:block" />
          <input
            type="range" min={0} max={100} value={s.volume} aria-label={t("player.volume")}
            onChange={(e) => control("volume", Number(e.target.value))}
            className="hidden h-1 w-20 cursor-pointer accent-[var(--accent)] sm:block"
          />
        </div>
      </div>
    </div>
  )
}
