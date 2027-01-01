"use client"

import { useCallback, useMemo, useState } from "react"
import { PRESET_SHAPE, THEMES, type Shape, type ThemeId } from "@/components/activity/art"

export type Widget = "music" | "wrapped" | "nib" | "pets"
export const ALL_WIDGETS: Widget[] = ["music", "wrapped", "pets", "nib"]
export const FONTS = {
  sans: "inherit",
  serif: "ui-serif, 'New York', Georgia, serif",
  mono: "ui-monospace, Menlo, Consolas, monospace",
  rounded: "ui-rounded, 'SF Pro Rounded', 'Arial Rounded MT Bold', 'Trebuchet MS', sans-serif",
  condensed: "'Avenir Next Condensed', 'HelveticaNeue-CondensedBold', 'Arial Narrow', sans-serif",
  display: "Didot, 'Bodoni MT', 'Playfair Display', Georgia, serif",
}
export const COLORS = [["violet", "#46307a"], ["rose", "#6b3d4b"], ["indigo", "#342c6b"], ["lagoon", "#184a52"], ["clay", "#753722"], ["berry", "#712a47"], ["fern", "#2a5237"], ["slate", "#3a3d42"]] as const

export interface Prefs {
  theme: ThemeId; shape: Shape; color: string; matchSong: boolean; artwork: boolean
  style: "solid" | "clear"; widgets: Widget[]; sizes: Partial<Record<Widget, "small" | "wide">>
  clockOn: boolean; hour12: boolean; zone: string; font: keyof typeof FONTS; sounds: boolean
}
export const DEFAULTS: Prefs = {
  theme: "dusk", shape: "wave", color: "", matchSong: false, artwork: false, style: "solid", widgets: ALL_WIDGETS,
  sizes: { music: "wide", wrapped: "small", nib: "small", pets: "wide" }, clockOn: true, hour12: true, zone: "", font: "sans", sounds: true,
}
/** Each theme is a colour, a shape and a layout. */
export const PRESETS: Record<ThemeId, Partial<Prefs>> = {
  dusk: { widgets: ALL_WIDGETS, sizes: DEFAULTS.sizes },
  orchid: { widgets: ["music"], sizes: { music: "wide" } },
  midnight: { widgets: ["music", "pets"], sizes: { music: "small", pets: "small" } },
  nebula: { widgets: ["pets", "music", "nib"], sizes: { pets: "wide", music: "small", nib: "small" } },
}
export const presetOf = (id: ThemeId): Partial<Prefs> => ({ theme: id, color: "", matchSong: false, artwork: false, shape: PRESET_SHAPE[id], ...PRESETS[id] })

const KEY = "lowest.hub.2"
function saved(): Partial<Prefs> {
  try { return JSON.parse(localStorage.getItem(KEY) || "{}") } catch { return {} }
}

/** Own choices win over the server default. */
export function usePrefs(defaults?: Partial<Prefs>) {
  const [own, setOwn] = useState<Partial<Prefs>>(saved)
  // Same object until something changes, so memoised screens skip the playback tick.
  const merged = useMemo<Prefs>(() => {
    const out = { ...DEFAULTS, ...defaults, ...own }
    return THEMES[out.theme] ? out : { ...out, theme: "dusk" }
  }, [defaults, own])
  const change = useCallback((patch: Partial<Prefs>) => setOwn((before) => {
    const next = { ...before, ...patch }
    try { localStorage.setItem(KEY, JSON.stringify(next)) } catch {}
    return next
  }), [])
  const reset = useCallback(() => {
    setOwn({})
    try { localStorage.removeItem(KEY) } catch {}
  }, [])
  return { prefs: merged, change, reset }
}

export const colorFor = (p: Prefs, song: string | null) => (p.matchSong && song) || p.color || THEMES[p.theme].tint

export function timeText(p: Prefs, locale: string, now: Date) {
  const format = { hour: "numeric", minute: "2-digit", hour12: p.hour12 } as const
  try { return now.toLocaleTimeString(locale, { ...format, timeZone: p.zone || undefined }) } catch { return now.toLocaleTimeString(locale, format) }
}
