"use client"

/* eslint-disable @next/next/no-img-element */
import { memo, useEffect, useId, useRef } from "react"
import { BAND, BOX, EYES, OUTLINE } from "./shape"

const masked = (viewBox: string, body: string): React.CSSProperties => {
  const url = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='${viewBox}'>${body}</svg>`)}")`
  return { WebkitMaskImage: url, maskImage: url, WebkitMaskSize: "100% 100%", maskSize: "100% 100%", WebkitMaskRepeat: "no-repeat", maskRepeat: "no-repeat" }
}
const VIEW = BOX.join(" ")
export const LOGO_RATIO = BOX[2] / BOX[3]
const MASK = masked(VIEW, `<path fill-rule='evenodd' d='${OUTLINE}${EYES}'/>`)

/** Where the mark sits inside a record of 100 by 100. */
const PLACE = `translate(${50 - (BOX[0] + BOX[2] / 2) * (72 / BOX[2])} ${50 - (BOX[1] + BOX[3] / 2) * (72 / BOX[2])}) scale(${72 / BOX[2]})`
export const CUT_MASK = masked("0 0 100 100", `<path fill-rule='evenodd' transform='${PLACE}' d='${OUTLINE}${EYES}'/>`)
export const RING_MASK = masked("0 0 100 100", `<mask id="m"><rect width="100" height="100" fill="white"/><path transform="${PLACE}" d="${OUTLINE}" fill="black"/></mask><circle cx="50" cy="50" r="50" mask="url(#m)"/>`)

/** Neutral black vinyl: rings of grooves, then two soft reflections. */
export const GROOVES = "repeating-radial-gradient(circle closest-side at 50% 50%, #121214 0 6.4%, #030304 6.4% 7.4%, #232427 7.4% 8.2%)"
export const SHEEN = "conic-gradient(from 0deg, transparent 0 25deg, rgba(255,255,255,.09) 52deg, transparent 85deg 200deg, rgba(255,255,255,.26) 238deg, transparent 278deg)"
export const VINYL = `${SHEEN}, ${GROOVES}`

/** The outline that is scored into the record before it is cut. */
export const CutLine = () => (
  <svg aria-hidden viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
    <path className="lw-trace" pathLength={1} transform={PLACE} d={`${OUTLINE}${EYES}`} fill="none" stroke="#fff" strokeOpacity={0.75} strokeWidth={2.4} />
  </svg>
)

/** The mark in one colour, for headers and pills. */
export const Mark = ({ className = "" }: { className?: string }) => (
  <svg aria-hidden viewBox={VIEW} className={className}>
    <path fill="currentColor" fillRule="evenodd" d={`${OUTLINE}${EYES}`} />
    <path fill="none" stroke="#000" strokeOpacity={0.35} strokeWidth={12} d={BAND} />
  </svg>
)

/** The mark pressed out of a record, with a little thickness. Only transforms move. */
export const VinylLogo = memo(function VinylLogo({ className = "", float }: { className?: string; float?: boolean }) {
  return (
    <span aria-hidden className={`inline-flex items-center justify-center ${className}`} style={{ perspective: 700, containerType: "size" }}>
      <span className="relative block" style={{ width: `min(100cqw, ${LOGO_RATIO * 100}cqh)`, aspectRatio: String(LOGO_RATIO) }}>
        <span className={`absolute inset-0 ${float ? "lw-float" : ""}`} style={{ transformStyle: "preserve-3d" }}>
          {[3, 2, 1].map((i) => <span key={i} className="absolute inset-0" style={{ ...MASK, background: i === 3 ? "#000" : "#17181a", transform: `translate3d(0, ${i * 2}px, ${-i * 3}px)` }} />)}
          {/* A rim of light along the top edge lifts it off dark panels. */}
          <span className="absolute inset-0" style={{ ...MASK, background: "linear-gradient(180deg, #9a9ca1, #3b3d41 45%, transparent)", transform: "translate3d(0,-1.5px,-1px)" }} />
          <span className="absolute inset-0" style={{ ...MASK, background: VINYL }} />
          <span className="absolute inset-0" style={{ ...MASK, background: "linear-gradient(115deg, transparent 16%, rgba(255,255,255,.3) 29%, transparent 43% 63%, rgba(255,255,255,.18) 73%, transparent 85%)" }} />
          <svg viewBox={VIEW} className="absolute inset-0 h-full w-full"><path d={BAND} fill="none" stroke="#fff" strokeOpacity={0.13} strokeWidth={5} /></svg>
        </span>
        <span className="absolute -bottom-[14%] left-[18%] right-[18%] h-[11%]" style={{ background: "radial-gradient(closest-side, rgba(0,0,0,.5), transparent)" }} />
      </span>
    </span>
  )
})

/** The yearly recap badge: a card with the mark, hung from a lanyard in a square panel. */
/** The recap shown through January is still last year's. */
export const recapYear = (d = new Date()) => d.getFullYear() - (d.getMonth() === 0 ? 1 : 0)

/** Lanyard badge for the yearly recap. */
export const Badge = memo(function Badge({ year, className = "" }: { year: number; className?: string }) {
  const id = useId().replace(/:/g, "")
  const u = (name: string) => `url(#${id}${name})`
  return (
    <svg aria-hidden viewBox="0 0 200 200" className={className}>
      <defs>
        <radialGradient id={`${id}p`} cx=".5" cy=".24" r=".82"><stop offset="0" stopColor="#7d4fd8" /><stop offset=".5" stopColor="#3f2578" /><stop offset="1" stopColor="#1a0f33" /></radialGradient>
        <linearGradient id={`${id}c`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2c1b55" /><stop offset="1" stopColor="#1c1040" /></linearGradient>
        <linearGradient id={`${id}r`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f4f1fb" /><stop offset=".5" stopColor="#8d84a8" /><stop offset="1" stopColor="#d9d3ea" /></linearGradient>
        <linearGradient id={`${id}h`} gradientUnits="userSpaceOnUse" x1={BOX[0]} y1={BOX[1]} x2={BOX[0] + BOX[2]} y2={BOX[1] + BOX[3]}>
          <stop offset="0" stopColor="#ffd9a0" /><stop offset=".18" stopColor="#ff9bd8" /><stop offset=".38" stopColor="#b9a4ff" /><stop offset=".54" stopColor="#86e8ff" /><stop offset=".68" stopColor="#c4ffd6" /><stop offset=".82" stopColor="#ff9bd0" /><stop offset="1" stopColor="#b9a0ff" />
        </linearGradient>
        <clipPath id={`${id}k`}><rect width="200" height="200" rx="26" /></clipPath>
      </defs>
      <g clipPath={u("k")}>
        <rect width="200" height="200" fill={u("p")} />
        <path d="M63-2h21l22 52-10 7zM137-2h-21L94 50l10 7z" fill="#170e29" />
        <path d="M70-2l29 55M77-2l25 50M130-2l-29 55M123-2l-25 50" stroke="#6f5a9c" strokeWidth="1" strokeDasharray="2.5 1.5" fill="none" />
        <g transform="rotate(-7 100 124)">
          <rect x="48" y="62" width="104" height="126" rx="11" fill="#000" opacity=".35" transform="translate(2 6)" />
          <rect x="48" y="62" width="104" height="126" rx="11" fill={u("c")} stroke={u("r")} strokeWidth="2.6" />
          <rect x="84" y="69" width="32" height="7" rx="3.5" fill="#0b0618" />
          <svg x="61" y="83" width="78" height={78 / LOGO_RATIO} viewBox={VIEW} overflow="visible">
            <path d={OUTLINE} fill={u("h")} stroke={u("h")} strokeWidth="22" strokeLinejoin="round" />
            <path d={BAND} fill="#21134a" stroke="#21134a" strokeWidth="8" strokeLinejoin="round" />
            <path d={EYES} fill={u("h")} stroke={u("h")} strokeWidth="8" strokeLinejoin="round" />
          </svg>
          <text x="100" y="174" textAnchor="middle" fontSize="29" fontWeight="900" letterSpacing=".5" fill="#cbb0ff" fontFamily="system-ui, sans-serif">{year}</text>
        </g>
        <rect x="91" y="43" width="18" height="17" rx="5" fill={u("r")} />
        <circle cx="100" cy="51" r="3" fill="#3b3252" />
        <rect x="94.5" y="58" width="11" height="17" rx="4" fill="none" stroke={u("r")} strokeWidth="3.4" />
      </g>
      <rect x=".5" y=".5" width="199" height="199" rx="26" fill="none" stroke="#fff" strokeOpacity=".1" />
    </svg>
  )
})

/** The helmet is lowest's own mask, inked in black, white and grey. */
function Head() {
  return (
    <g strokeLinejoin="round">
      <path d={OUTLINE} fill="#f4f4f5" stroke="#0e0e10" strokeWidth={17} />
      <path d={OUTLINE} fill="#f4f4f5" />
      {/* Hatched shade down the right side. */}
      <path d="M482 118V295q-10 44-66 72H330q88-34 112-108l8-132z" fill="#b9babd" />
      <path d={BAND} fill="#17171a" stroke="#0e0e10" strokeWidth={9} />
      <path d={EYES} fill="#fff" stroke="#0e0e10" strokeWidth={5} />
      <path d="M52 118q6-18 24-20M440 100q18-6 28 10M236 124q12-8 32-4" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" />
    </g>
  )
}

const speed = Array.from({ length: 30 }, (_, i) => {
  const a = (i / 30) * Math.PI * 2
  return `M${(50 + Math.cos(a) * 43).toFixed(1)} ${(50 + Math.sin(a) * 43).toFixed(1)}L${(50 + Math.cos(a) * (58 + (i % 4) * 5)).toFixed(1)} ${(50 + Math.sin(a) * (58 + (i % 4) * 5)).toFixed(1)}`
}).join("")

/** Nib, lowest's own little robot: a close-up, or the whole of it riding its board. */
export const Mascot = memo(function Mascot({ className = "", full }: { className?: string; full?: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" className={className}>
      <rect width="100" height="100" fill="#77787c" />
      {full ? (
        <g stroke="#0e0e10" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
          <ellipse cx="50" cy="92" rx="30" ry="4" fill="#000" opacity=".28" stroke="none" />
          <g className="lw-bob">
            <path d="M15 77q35-9 70 0-3 10-35 10T15 77z" fill="#2c2d31" />
            <path d="M22 78q28-6 56 0" fill="none" stroke="#c9cacd" />
            <path d="M43 62l-5 14M57 62l5 14" fill="none" strokeWidth="7" />
            <path d="M38 46q12-6 24 0l-3 20H41z" fill="#3a3b40" />
            <path d="M39 49L27 60M61 49l13-7" fill="none" strokeWidth="5.5" />
            <path d="M45 53h10v7H45z" fill="#e8e8ea" />
            <g transform="translate(22 10) scale(.11)"><Head /></g>
          </g>
        </g>
      ) : (
        <>
          <path d={speed} stroke="#fff" strokeWidth=".8" opacity=".6" />
          <g stroke="#0e0e10" strokeWidth="2.6" strokeLinejoin="round">
            <path d="M22 104V92q2-16 28-16t28 16v12z" fill="#2c2d31" />
            <path d="M36 80l14 10 14-10M27 94l10 6M73 94l-10 6" fill="none" stroke="#c9cacd" />
          </g>
          <g transform="translate(-1 -4) scale(.199)"><Head /></g>
        </>
      )}
    </svg>
  )
})

/* ---------- Pixel art, painted once on a small canvas and scaled up. ---------- */

type Ctx = CanvasRenderingContext2D
const rect = (g: Ctx, color: string, x: number, y: number, w: number, h: number) => { g.fillStyle = color; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)) }
/** Deterministic noise, so the scene never changes between paints. */
const rand = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647

function disc(g: Ctx, color: string, cx: number, cy: number, rx: number, ry: number) {
  for (let y = -ry; y <= ry; y++) {
    const half = Math.round(rx * Math.sqrt(1 - (y * y) / (ry * ry)))
    rect(g, color, cx - half, cy + y, half * 2 + 1, 1)
  }
}

function sky(g: Ctx, w: number, horizon: number) {
  const bands = ["#171338", "#221a4a", "#32215c", "#4a2a6e", "#6e3578", "#9c4a80", "#d06a82"]
  const step = horizon / bands.length
  bands.forEach((c, i) => {
    rect(g, c, 0, i * step, w, step + 1)
    // Checker dithering between bands.
    if (i) for (let x = 0; x < w; x += 2) { rect(g, c, x, i * step - 1, 1, 1); rect(g, c, x + 1, i * step - 2, 1, 1) }
  })
  const r = rand(7)
  for (let i = 0; i < 60; i++) {
    const x = r() * w, y = r() * horizon * 0.55, big = r() > 0.92
    rect(g, "#e9ddff", x, y, 1, 1)
    if (big) { rect(g, "#e9ddff", x - 1, y, 3, 1); rect(g, "#e9ddff", x, y - 1, 1, 3) }
  }
}

function cloud(g: Ctx, x: number, y: number, size: number, color: string) {
  disc(g, color, x, y, size * 2, Math.max(1, Math.round(size / 2)))
  disc(g, color, x - size, y - 1, size, Math.max(1, Math.round(size / 2)))
  disc(g, color, x + size / 2, y - 2, size, Math.max(2, Math.round(size / 1.6)))
}

function egg(g: Ctx, cx: number, base: number, size: number, shell: string, shade: string, spot: string) {
  const rx = size, ry = Math.round(size * 1.3)
  for (let y = -ry; y <= ry; y++) {
    const t = y / ry
    const half = Math.round(rx * Math.sqrt(1 - t * t) * (t < 0 ? 1 + t * 0.14 : 1))
    const row = base - ry + y
    rect(g, "#1a1230", cx - half - 1, row, half * 2 + 3, 1)
    rect(g, shell, cx - half, row, half * 2 + 1, 1)
    rect(g, shade, cx + half * 0.45, row, half * 0.55 + 1, 1)
  }
  rect(g, "#1a1230", cx - 3, base - ry * 2 - 1, 7, 1)
  const s = Math.max(2, Math.round(size / 4))
  rect(g, spot, cx - size * 0.55, base - ry * 1.35, s * 1.6, s)
  rect(g, spot, cx - size * 0.2, base - ry * 1.6, s, s)
  rect(g, spot, cx + size * 0.25, base - ry * 0.85, s, s * 1.4)
  rect(g, spot, cx - size * 0.6, base - ry * 0.55, s, s)
  rect(g, "#fff8ee", cx - size * 0.45, base - ry * 1.55, 2, 3)
  rect(g, "#d6366b", cx + size * 0.35, base - ry * 0.45, 2, 2)
}

const EGGS = [["#f6e3a1", "#d9b45c", "#d89a2b"], ["#e6e2df", "#b9b2b6", "#8d8592"], ["#cfe6f2", "#96bcd6", "#3d8ac4"]]

function scene(g: Ctx, w: number, h: number, big: boolean) {
  const horizon = Math.round(h * (big ? 0.5 : 0.72))
  sky(g, w, horizon)
  disc(g, "#f7b98a", w * (big ? 0.5 : 0.6), horizon, w * 0.24, w * 0.24)
  disc(g, "#ffe3a8", w * (big ? 0.5 : 0.6), horizon, w * 0.19, w * 0.19)
  cloud(g, w * 0.12, horizon - 16, 7, "#b4628f"); cloud(g, w * 0.88, horizon - 28, 6, "#8a4c86"); cloud(g, w * 0.3, horizon - 36, 4, "#6e3578")
  // Far trees.
  const r = rand(11)
  for (let x = -2; x < w; x += 4) { const t = 3 + r() * 6; for (let i = 0; i < t; i++) rect(g, "#2b2150", x + 2 - i / 2, horizon - t + i, i + 1, 1) }
  rect(g, "#22304a", 0, horizon, w, h - horizon)
  rect(g, "#3f7a4e", 0, horizon, w, 3)
  for (let x = 0; x < w; x += 2) rect(g, r() > 0.5 ? "#66a65c" : "#3f7a4e", x, horizon - 1 - (r() > 0.7 ? 1 : 0), 1, 2)
  for (let i = 0; i < 26; i++) rect(g, ["#f7a8c8", "#ffe3a8", "#bfe0ff"][i % 3], r() * w, horizon + 4 + r() * 8, 1, 1)
  if (big) {
    const span = Math.min(w, h * 0.52), left = (w - span) / 2
    const floor = horizon - 4, size = Math.round(span * 0.105)
    rect(g, "#1a1230", left + span * 0.06 - 1, floor - 1, span * 0.88 + 2, 9)
    rect(g, "#b97a45", left + span * 0.06, floor, span * 0.88, 7)
    for (let x = left + span * 0.06; x < left + span * 0.94; x += 4) rect(g, "#8a5430", x, floor + 2, 2, 4)
    EGGS.forEach((c, i) => egg(g, Math.round(left + span * (0.22 + i * 0.28)), floor, size, c[0], c[1], c[2]))
    for (let i = 0; i < w / 16; i++) cloud(g, r() * w, h - 4 - r() * 6, 5, i % 2 ? "#1f4a46" : "#173a3c")
  } else {
    const base = h - 8
    EGGS.forEach((c, i) => egg(g, Math.round(w * (0.46 + i * 0.13)), base, Math.round(w * 0.042), c[0], c[1], c[2]))
    // Tent.
    for (let i = 0; i < 22; i++) rect(g, i % 6 < 3 ? "#f4efe6" : "#d9d0c4", w * 0.9 - i * 0.6, base - 21 + i, i * 1.2 + 1, 1)
    for (let i = 0; i < 11; i++) rect(g, "#1a1230", w * 0.9 - i * 0.4, base - 10 + i, i * 0.8 + 1, 1)
    rect(g, "#8a5430", w * 0.9 - 3, base - 26, 1, 6); rect(g, "#8a5430", w * 0.9 + 3, base - 26, 1, 6)
  }
}

/** Isometric starter room: two walls, a window and four numbered floor spots. */
function room(g: Ctx, w: number, h: number) {
  rect(g, "#1d2b3f", 0, 0, w, h)
  const r = rand(23)
  for (let i = 0; i < 130; i++) cloud(g, r() * w, r() * h, 3 + r() * 5, ["#1f4a46", "#2b5b50", "#24343f"][i % 3])
  const cx = w / 2, top = h * 0.24, half = w * 0.42, drop = half / 2, wall = h * 0.22
  const poly = (color: string, points: number[][]) => {
    g.fillStyle = color
    g.beginPath()
    points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
    g.closePath()
    g.fill()
  }
  poly("#b8a98f", [[cx, top], [cx - half, top + drop], [cx - half, top + drop + wall], [cx, top + wall]])
  poly("#d6c9ae", [[cx, top], [cx + half, top + drop], [cx + half, top + drop + wall], [cx, top + wall]])
  poly("#a8713f", [[cx, top + wall], [cx + half, top + drop + wall], [cx, top + drop * 2 + wall], [cx - half, top + drop + wall]])
  g.strokeStyle = "#7c4f2a"
  g.lineWidth = 1
  for (let i = 1; i < 8; i++) {
    g.beginPath()
    g.moveTo(cx - (half * i) / 8, top + wall + (drop * i) / 8)
    g.lineTo(cx + half - (half * i) / 8, top + drop + wall + (drop * i) / 8)
    g.stroke()
  }
  poly("#f4efe6", [[cx + half * 0.3, top + drop * 0.45 + 6], [cx + half * 0.68, top + drop * 0.83 + 6], [cx + half * 0.68, top + drop * 0.83 + wall * 0.62], [cx + half * 0.3, top + drop * 0.45 + wall * 0.62]])
  poly("#22215a", [[cx + half * 0.34, top + drop * 0.49 + 9], [cx + half * 0.64, top + drop * 0.79 + 9], [cx + half * 0.64, top + drop * 0.79 + wall * 0.57], [cx + half * 0.34, top + drop * 0.49 + wall * 0.57]])
  rect(g, "#ffe3a8", cx + half * 0.54, top + drop * 0.7 + 14, 3, 3)
  g.font = "bold 8px monospace"
  g.textAlign = "center"
  ;[[0, 0.52], [-0.45, 0.98], [0.45, 0.98], [0, 1.45]].forEach(([dx, dy], i) => {
    const x = cx + dx * half, y = top + wall + dy * drop
    g.strokeStyle = "#f4efe6"
    g.setLineDash([3, 2])
    g.beginPath(); g.moveTo(x, y - 9); g.lineTo(x + 18, y); g.lineTo(x, y + 9); g.lineTo(x - 18, y); g.closePath(); g.stroke()
    g.setLineDash([])
    g.fillStyle = "#f4efe6"
    g.fillText(String(i + 1), x, y + 3)
  })
}

export const Pixel = memo(function Pixel({ kind, className = "" }: { kind: "tile" | "eggs" | "room"; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current, g = canvas?.getContext("2d")
    if (!canvas || !g) return
    let [w, h] = kind === "tile" ? [200, 92] : kind === "eggs" ? [150, 290] : [160, 250]
    if (kind === "eggs" && canvas.clientHeight) w = Math.max(150, Math.round((h * canvas.clientWidth) / canvas.clientHeight))
    canvas.width = w
    canvas.height = h
    if (kind === "room") room(g, w, h)
    else scene(g, w, h, kind === "eggs")
  }, [kind])
  return <canvas ref={ref} aria-hidden className={`object-cover ${className}`} style={{ imageRendering: "pixelated" }} />
})

/* ---------- Themes and background shapes. ---------- */

export const THEMES = {
  dusk: { name: "Dusk", base: "#0d0a16", tint: "#46307a" },
  orchid: { name: "Orchid", base: "#0f0b22", tint: "#4b318c" },
  midnight: { name: "Midnight", base: "#040a16", tint: "#1c3766" },
  nebula: { name: "Ember", base: "#14070d", tint: "#85291f" },
}
export type ThemeId = keyof typeof THEMES
export const SHAPES = ["wave", "ribbon", "rings", "hills", "crease", "bloom", "night", "ember"] as const
export type Shape = (typeof SHAPES)[number]
export const PRESET_SHAPE: Record<ThemeId, Shape> = { dusk: "wave", orchid: "crease", midnight: "night", nebula: "ember" }

export function mix(a: string, b: string, t: number) {
  const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16)
  const part = (shift: number) => Math.round(((x >> shift) & 255) * (1 - t) + ((y >> shift) & 255) * t)
  return `#${((part(16) << 16) | (part(8) << 8) | part(0)).toString(16).padStart(6, "0")}`
}

/** The same hue, as bright as asked: lit edges and horizons stay in the chosen colour. */
function vivid(color: string, peak: number) {
  const n = parseInt(color.slice(1), 16)
  const rgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255]
  const scale = peak / Math.max(1, ...rgb)
  return `#${rgb.map((v) => Math.min(255, Math.round(v * scale)).toString(16).padStart(2, "0")).join("")}`
}

/** Top edges of the layers, back to front, in a box of 100 by 100 stretched to the screen. */
const EDGES: Record<Exclude<Shape, "rings" | "bloom">, string[]> = {
  wave: ["M-10 75Q46 49 110 69", "M-10 85Q52 62 110 81", "M-10 95Q56 77 110 93"],
  ribbon: ["M-10 54C16 72 52 80 110 63", "M-10 73C22 86 62 87 110 72", "M-10 87C30 97 72 93 110 82"],
  hills: ["M-10 77C24 78 56 72 110 61", "M-10 72C26 72 52 90 110 83", "M-10 93C28 80 66 98 110 90"],
  crease: ["M-10 86C22 80 70 62 110 36", "M-10 98C30 90 72 76 110 52", "M6 110C44 96 78 86 110 68", "M44 110C68 102 90 96 110 86"],
  night: ["M-10 66C8 62 30 72 52 71S92 61 110 64", "M-10 74C18 66 48 86 72 82S100 70 110 71", "M-10 92C26 78 62 98 110 84"],
  ember: ["M-10 69C8 67 30 72 47 81C66 74 86 65 110 69", "M-10 84C18 73 42 82 62 93C78 84 94 79 110 82", "M-10 97C28 88 66 102 110 93"],
}
const GLOWS = [6, 11, 17, 25, 34]
const STARS = [[8, 9], [31, 15], [47, 6], [66, 21], [83, 11], [93, 34], [57, 39], [19, 45], [74, 49], [39, 53]]
const EMBERS = [[14, 58], [27, 52], [58, 47], [71, 61], [86, 55], [44, 63], [91, 66]]

/** Soft layered scenery in one hue: a dim sky, then shapes with a faint lit edge. */
export const Backdrop = memo(function Backdrop({ shape, color, base, artwork, className = "" }: { shape: Shape; color: string; base: string; artwork?: boolean; className?: string }) {
  const id = useId().replace(/:/g, "")
  const u = (name: string) => `url(#${id}${name})`
  const night = shape === "night", ember = shape === "ember"
  const edge = mix(vivid(color, 232), ember ? "#ffb070" : "#ffd2b8", ember ? 0.4 : 0.3)
  const glow = ember ? mix(vivid(color, 235), "#ff8438", 0.4) : vivid(color, 205)
  const top = mix(base, color, ember ? 0.12 : 0.2), middle = mix(base, color, ember ? 0.3 : 0.42)
  const soft = (name: string, fill: string, opacity: number) => (
    <radialGradient id={`${id}${name}`}>
      <stop offset="0" stopColor={fill} stopOpacity={opacity} /><stop offset=".55" stopColor={fill} stopOpacity={opacity * 0.4} /><stop offset="1" stopColor={fill} stopOpacity="0" />
    </radialGradient>
  )
  const edges = shape === "rings" || shape === "bloom" ? [] : EDGES[shape]
  return (
    <div aria-hidden className={`overflow-hidden ${className}`} style={{ background: base }}>
      <div className="relative h-full w-full" style={{ containerType: "size" }}>
        <svg viewBox="0 0 100 100" preserveAspectRatio={shape === "rings" ? "xMidYMax slice" : "none"} className="absolute inset-0 h-full w-full">
          <defs>
            <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} /><stop offset=".55" stopColor={middle} /><stop offset="1" stopColor={mix(base, color, 0.24)} /></linearGradient>
            {/* Each layer nearer the front catches a little more light. */}
            {edges.map((_, i) => {
              const lit = mix(color, edge, ember || night ? 0.04 : 0.07 + i * 0.09)
              return (
                <linearGradient key={i} id={`${id}f${i}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor={mix(base, lit, ember || night ? 0.5 : 0.92)} /><stop offset=".4" stopColor={mix(base, lit, ember || night ? 0.24 : 0.52)} /><stop offset="1" stopColor={mix(base, color, 0.16)} />
                </linearGradient>
              )
            })}
            <linearGradient id={`${id}edge`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="100" y2="0">
              <stop offset="0" stopColor={edge} stopOpacity=".25" /><stop offset=".45" stopColor={edge} /><stop offset="1" stopColor={edge} stopOpacity=".3" />
            </linearGradient>
            {soft("soft", mix(color, "#ffffff", 0.08), 0.75)}
            {soft("glow", glow, night ? 0.7 : 1)}
            {soft("warm", mix(vivid(color, 190), "#ffb070", 0.45), 0.55)}
            {soft("core", mix(color, "#fff0d0", 0.85), 1)}
            {edges.map((d, i) => <clipPath key={i} id={`${id}c${i}`}><path d={`${d}V120H-10Z`} /></clipPath>)}
          </defs>
          <rect x="-50" y="-50" width="200" height="200" fill={u("sky")} />
          <ellipse cx="50" cy="38" rx="80" ry="36" fill={u("soft")} opacity=".45" />
          {night && <><ellipse cx="34" cy="65" rx="72" ry="13" fill={u("glow")} /><ellipse cx="24" cy="65" rx="46" ry="3.5" fill={u("glow")} /></>}
          {ember && <><ellipse cx="48" cy="73" rx="95" ry="30" fill={u("glow")} opacity=".9" /><ellipse cx="46" cy="78" rx="46" ry="12" fill={u("glow")} /><ellipse cx="46" cy="80" rx="30" ry="5" fill={u("core")} /></>}
          {edges.map((d, i) => (
            <g key={i}>
              <path d={`${d}V120H-10Z`} fill={u(`f${i}`)} />
              <g clipPath={u(`c${i}`)} fill="none" stroke={u("edge")}>
                {GLOWS.map((w) => <path key={w} d={d} strokeWidth={w / 2.4} strokeOpacity={ember ? 0.065 : 0.05} />)}
              </g>
              <path d={d} fill="none" stroke={u("edge")} strokeWidth="1.2" strokeOpacity={ember ? 0.9 : 0.7} vectorEffect="non-scaling-stroke" />
            </g>
          ))}
          {shape === "rings" && [96, 74, 52, 31].map((r, i) => (
            <g key={r}>
              <circle cx="50" cy="108" r={r} fill={mix(base, color, 0.44 + i * 0.12)} />
              {[5, 3, 1.4].map((w) => <circle key={w} cx="50" cy="108" r={r - w / 2} fill="none" stroke={edge} strokeOpacity=".08" strokeWidth={w} />)}
              <circle cx="50" cy="108" r={r} fill="none" stroke={edge} strokeOpacity=".65" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
              <circle cx="50" cy="108" r={r * 0.8} fill={base} opacity=".42" />
            </g>
          ))}
          {shape === "bloom" && <><ellipse cx="12" cy="96" rx="80" ry="50" fill={u("glow")} opacity=".7" /><ellipse cx="96" cy="88" rx="66" ry="44" fill={u("warm")} /><ellipse cx="94" cy="14" rx="60" ry="46" fill={u("soft")} /></>}
        </svg>
        {night && <>
          <svg viewBox="0 0 24 24" className="absolute left-[14%] top-[23%]" style={{ width: "max(7px, 7cqmin)", height: "max(7px, 7cqmin)" }}><path d="M9 2a10 10 0 1 0 13 13A9 9 0 0 1 9 2z" fill="#eef0fa" /></svg>
          {STARS.map(([x, y]) => <span key={x} className="absolute h-px w-px rounded-full bg-white/70 shadow-[0_0_2px_#fff]" style={{ left: `${x}%`, top: `${y}%` }} />)}
        </>}
        {ember && EMBERS.map(([x, y]) => <span key={x} className="absolute h-[2px] w-[2px] rounded-full opacity-70" style={{ left: `${x}%`, top: `${y}%`, background: edge }} />)}
        {artwork && <svg viewBox={VIEW} className="absolute left-1/2 top-[34%] w-[46cqmin] -translate-x-1/2 opacity-[.05]"><path d={`${OUTLINE}${EYES}`} fill="#fff" fillRule="evenodd" /></svg>}
      </div>
    </div>
  )
})
