export const BANNER_THEMES = [
  { id: "normal", label: "Normal" },
  { id: "halloween", label: "Halloween" },
  { id: "christmas", label: "Christmas" },
] as const

export type BannerTheme = (typeof BANNER_THEMES)[number]["id"]

/** Longest "Banner text": it has to fit in one line. */
export const BANNER_TEXT_MAX = 80

/** Stored themes, including the earlier ones (default, snow, stars, party). */
export function normalizeTheme(value: unknown): BannerTheme {
  if (value === "halloween") return "halloween"
  return value === "christmas" || value === "snow" ? "christmas" : "normal"
}

/** Only https URLs or internal paths ("/commands"). Anything else returns null. */
export function safeLink(value: string | null | undefined): string | null {
  const link = (value ?? "").trim()
  // No spaces, control characters or backslashes: browsers would reinterpret them ("/\evil.com").
  if (!link || link.length > 300 || /[\u0000-\u0020\u007f\\]/.test(link)) return null
  if (link.startsWith("/")) return link.startsWith("//") ? null : link
  if (!/^https:\/\//i.test(link)) return null
  try {
    const url = new URL(link)
    return url.username || url.password ? null : link
  } catch {
    return null
  }
}

/** Whole days until the end (UTC) of a YYYY-MM-DD date; null if missing, invalid or past. */
export function daysLeft(deadline: string | null | undefined, now = Date.now()): number | null {
  if (!deadline || !/^\d{4}-\d{2}-\d{2}$/.test(deadline)) return null
  const end = Date.parse(`${deadline}T23:59:59Z`)
  if (Number.isNaN(end) || end < now) return null
  return Math.max(1, Math.ceil((end - now) / 86_400_000))
}

/** Splits `text` into plain and highlighted parts. `highlight` is a comma-separated list of phrases. */
export function highlightParts(text: string, highlight: string | null | undefined): { text: string; on: boolean }[] {
  const phrases = (highlight ?? "")
    .split(",")
    .map(p => p.trim())
    .filter(Boolean)
    .sort((a, b) => b.length - a.length)
  if (!phrases.length) return [{ text, on: false }]
  const re = new RegExp(`(${phrases.map(p => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi")
  return text
    .split(re)
    .map((part, i) => ({ text: part, on: i % 2 === 1 }))
    .filter(p => p.text)
}
