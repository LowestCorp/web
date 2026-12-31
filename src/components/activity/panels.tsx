"use client"

import { useEffect, useState } from "react"
import type { ActivityApi } from "@/lib/activity/use-activity"
import { useMessages } from "@/components/site/locale"
import { hubMessages, type HubKey } from "@/lib/i18n/areas/activity-hub"
import { chip } from "./parts"

interface Settings {
  canManage: boolean; autoplay: boolean; autodj: boolean; autoShuffle: boolean; voiceStatus: boolean; maxBitrate: boolean
  volume: number; crossfade: number; djRoleId: string | null; stay: "here" | "elsewhere" | "off"; roles: { id: string; name: string }[]
}

const TOGGLES = [
  ["autoShuffle", "settings.autoShuffle", "settings.autoShuffleText"],
  ["autoplay", "settings.autoplay", "settings.autoplayText"],
  ["autodj", "settings.autodj", "settings.autodjText"],
  ["voiceStatus", "settings.voiceStatus", "settings.voiceStatusText"],
  ["maxBitrate", "settings.maxBitrate", "settings.maxBitrateText"],
] as const

const select = "rounded-lg bg-white/10 px-2 py-1 text-sm [&>option]:text-black"

function Row({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="flex items-center justify-between gap-3">
      <span className="min-w-0">{label}{hint && <span className="block text-[11px] text-white/50">{hint}</span>}</span>
      {children}
    </label>
  )
}

export function SettingsPanel({ api }: { api: ActivityApi }) {
  const t = useMessages(hubMessages)
  const [cfg, setCfg] = useState<Settings | null>(null)
  const { load, act } = api
  useEffect(() => { load<Settings>("settings").then(setCfg) }, [load])
  if (!cfg) return <p className="text-white/50">{api.mode === "demo" ? t("discordOnly") : "…"}</p>
  const off = !cfg.canManage
  const save = async (key: string, value: unknown) => {
    await act({ type: "setting", key, value })
    const next = await load<Settings>("settings")
    if (next) setCfg(next)
  }
  return (
    <div className="space-y-3 text-sm">
      <p className="font-semibold">{t("settings.title")}</p>
      {off && <p className="text-xs text-white/50">{t("settings.locked")}</p>}
      {TOGGLES.map(([key, label, hint]) => (
        <Row key={key} label={t(label)} hint={t(hint)}>
          <input type="checkbox" disabled={off} checked={cfg[key]} onChange={(e) => save(key, e.target.checked)} className="accent-[var(--accent)]" />
        </Row>
      ))}
      <Row label={t("settings.crossfade")}>
        <select disabled={off} value={cfg.crossfade} onChange={(e) => save("crossfade", Number(e.target.value))} className={select}>
          {[0, 3, 6, 9, 12].concat([0, 3, 6, 9, 12].includes(cfg.crossfade) ? [] : [cfg.crossfade]).map((n) => <option key={n} value={n}>{n ? t("settings.seconds", { n }) : t("settings.off")}</option>)}
        </select>
      </Row>
      <Row label={t("settings.volume")}>
        <select disabled={off} value={cfg.volume} onChange={(e) => save("volume", Number(e.target.value))} className={select}>
          {[...new Set([10, 20, 30, 50, 70, 100, cfg.volume])].sort((a, b) => a - b).map((n) => <option key={n} value={n}>{n}%</option>)}
        </select>
      </Row>
      <Row label={t("settings.stay")} hint={cfg.stay === "elsewhere" ? t("settings.stayElsewhere") : undefined}>
        <input type="checkbox" disabled={off} checked={cfg.stay === "here"} onChange={(e) => save("stay", e.target.checked)} className="accent-[var(--accent)]" />
      </Row>
      <Row label={t("settings.djRole")}>
        <select disabled={off} value={cfg.djRoleId ?? ""} onChange={(e) => save("djRoleId", e.target.value || null)} className={`${select} max-w-40`}>
          <option value="">{t("settings.none")}</option>
          {cfg.roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
      </Row>
    </div>
  )
}

const FILTERS: [HubKey, [string, string][]][] = [
  ["fx.speed", [["nightcore", "Nightcore"], ["slowed", "Slowed + reverb"], ["vaporwave", "Vaporwave"], ["chipmunk", "Chipmunk"]]],
  ["fx.space", [["room", "Room"], ["hall", "Hall"], ["space", "Space"], ["8d", "8D"]]],
  ["fx.sound", [["bassboost", "Bass boost"], ["boost", "Boost"], ["soft", "Soft"], ["piano", "Piano"], ["metal", "Metal"], ["karaoke", "Karaoke"], ["tremolo", "Tremolo"], ["vibrato", "Vibrato"]]],
]

export function FiltersPanel({ api }: { api: ActivityApi }) {
  const t = useMessages(hubMessages)
  const effect = api.state.effect ?? "off"
  const current = api.state.tune ?? { speed: 1, bass: 0, treble: 0 }
  const [tune, setTune] = useState(current)
  useEffect(() => setTune(current), [current.speed, current.bass, current.treble]) // eslint-disable-line react-hooks/exhaustive-deps
  const apply = (name: string, next = tune) => api.act({ type: "sound", effect: name, tune: next })
  if (api.mode === "demo") return <p className="text-white/50">{t("discordOnly")}</p>
  const slider = (key: "bass" | "treble" | "speed", label: HubKey, min: number, max: number, step: number) => (
    <label className="flex items-center gap-2 text-xs">
      <span className="w-14">{t(label)}</span>
      <input type="range" min={min} max={max} step={step} value={tune[key]} className="h-1 flex-1 accent-[var(--accent)]"
        onChange={(e) => setTune({ ...tune, [key]: Number(e.target.value) })}
        onPointerUp={(e) => apply(effect, { ...tune, [key]: Number((e.target as HTMLInputElement).value) })}
        onKeyUp={(e) => apply(effect, { ...tune, [key]: Number((e.target as HTMLInputElement).value) })} />
      <span className="w-10 text-right tabular-nums">{key === "speed" ? `${tune[key].toFixed(2)}x` : `${tune[key]} dB`}</span>
    </label>
  )
  return (
    <div className="space-y-3 text-sm">
      <div className="flex items-center justify-between">
        <p className="font-semibold">{t("fx.title")}</p>
        <button className="text-xs underline" onClick={() => apply("off", { speed: 1, bass: 0, treble: 0 })}>{t("fx.reset")}</button>
      </div>
      {FILTERS.map(([group, list]) => (
        <div key={group}>
          <p className="mb-1 text-xs text-white/50">{t(group)}</p>
          <div className="flex flex-wrap gap-1.5">
            {list.map(([id, label]) => <button key={id} className={chip(effect === id)} onClick={() => apply(effect === id ? "off" : id)}>{label}</button>)}
          </div>
        </div>
      ))}
      <p className="text-xs text-white/50">{t("fx.tone")}</p>
      {slider("bass", "fx.bass", -10, 10, 1)}
      {slider("treble", "fx.treble", -10, 10, 1)}
      {slider("speed", "fx.tempo", 0.5, 1.5, 0.05)}
    </div>
  )
}
