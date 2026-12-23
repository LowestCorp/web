"use client"

import { useEffect, useId, useRef } from "react"
import { Logo } from "@/components/site/settings"
import type { BannerTheme } from "@/lib/banner"

/* ───────── Bottom edge: irregular ground, generated once as a seamless 1800×16 SVG tile ───────── */

const W = 1800
const H = 16

function rng(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647
}

/** Crest points: a few waves (whole cycles, so the tile repeats), mounds and fine grain. */
function crest(seed: number, base: number, waves: [number, number][], mounds: number, lift: number, grain: number) {
  const r = rng(seed)
  const phases = waves.map(() => r() * Math.PI * 2)
  const bumps = Array.from({ length: mounds }, (_, i) => ({ x: ((i + 0.2 + r() * 0.6) * W) / mounds, w: 14 + r() * 46, h: lift * (0.35 + r() * 0.65) }))
  const pts: [number, number][] = []
  for (let x = 0; x <= W; x += 5) {
    let y = base
    waves.forEach(([cycles, amp], i) => (y -= Math.sin((x / W) * Math.PI * 2 * cycles + phases[i]) * amp))
    for (const b of bumps) y -= b.h * Math.exp(-(((x - b.x) / b.w) ** 2))
    if (x > 0 && x < W) y += (r() - 0.5) * grain
    pts.push([x, Math.round(y * 100) / 100])
  }
  pts[pts.length - 1][1] = pts[0][1]
  return pts
}

const line = (pts: [number, number][], dy = 0) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x} ${(y + dy).toFixed(2)}`).join("")
const area = (pts: [number, number][]) => `${line(pts)}L${W} ${H}L0 ${H}Z`

function drift(pts: [number, number][], top: string, bottom: string, shine: string, extra = "") {
  return (
    `<defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'><stop offset='.35' stop-color='${top}'/><stop offset='1' stop-color='${bottom}'/></linearGradient>` +
    `<filter id='a' x='-5%' y='-200%' width='110%' height='500%'><feGaussianBlur stdDeviation='2'/></filter>` +
    `<filter id='b' x='-5%' y='-100%' width='110%' height='300%'><feGaussianBlur stdDeviation='.45'/></filter></defs>` +
    `<path d='${line(pts)}' fill='none' stroke='${shine}' stroke-width='3.5' opacity='.35' filter='url(#a)'/>` +
    `<path d='${area(pts)}' fill='url(#g)'/>` +
    `<path d='${line(pts, 2.6)}' fill='none' stroke='${shine}' stroke-width='1.6' opacity='.16' filter='url(#b)'/>` +
    `<path d='${line(pts, 0.5)}' fill='none' stroke='${shine}' stroke-width='1' opacity='.7' filter='url(#b)'/>` +
    // brighter patches where the light catches the crest
    `<path d='${line(pts, 0.4)}' fill='none' stroke='#fff' stroke-width='1.2' stroke-linecap='round' opacity='.38' stroke-dasharray='38 29 17 21 56 44 11 26' filter='url(#b)'/>` +
    extra
  )
}

function sparks(seed: number, pts: [number, number][], count: number, color: string) {
  const r = rng(seed)
  return Array.from({ length: count }, () => {
    const [x, y] = pts[Math.floor(r() * (pts.length - 2)) + 1]
    return `<circle cx='${x}' cy='${(y + r() * 4).toFixed(1)}' r='${(0.35 + r() * 0.7).toFixed(2)}' fill='${color}' opacity='${(0.35 + r() * 0.6).toFixed(2)}'/>`
  }).join("")
}

function snowEdge() {
  const pts = crest(41, 11.4, [[3, 1.4], [7, 1], [29, 0.3]], 20, 4.8, 0.7)
  return drift(pts, "#7b68ad", "#43356b", "#e4dcff", sparks(7, pts, 140, "#f4f1ff"))
}

function normalEdge() {
  const back = crest(97, 9.6, [[4, 1.6], [13, 0.8]], 9, 2.6, 0.2)
  const front = crest(23, 12, [[5, 1.2], [17, 0.8], [41, 0.3]], 14, 3.2, 0.35)
  const r = rng(61)
  const glints = Array.from({ length: 22 }, (_, i) => {
    const [x, y] = front[Math.floor(((i + r()) / 22) * (front.length - 2)) + 1]
    const s = 1.2 + r() * 1.8
    return `<path transform='translate(${x} ${(y - 0.6).toFixed(1)})' d='M0-${s}Q.3-.3 ${s} 0Q.3.3 0 ${s}Q-.3.3-${s} 0Q-.3-.3 0-${s}Z' fill='#f1ecff' opacity='.85'/>`
  }).join("")
  return `<path d='${area(back)}' fill='#6e52b5' opacity='.38'/>` + drift(front, "#5a429c", "#2c1f52", "#c4b5fd", glints)
}

function halloweenEdge() {
  const pts = crest(131, 12.4, [[4, 0.9], [19, 0.5]], 18, 3.4, 0.9)
  const r = rng(17)
  const at = (i: number, n: number) => pts[Math.floor(((i + 0.15 + r() * 0.7) / n) * (pts.length - 2)) + 1]
  const grass = Array.from({ length: 60 }, (_, i) => {
    const [x, y] = at(i, 60)
    const h = 2 + r() * 3.5
    return `<path d='M${x - 2} ${y + 1}q1-1 ${r() * 2 - 1.5}-${h}q.8 ${h * 0.6} 1.6 ${h - 1}q.4-${h} 2.4-${h * 0.8}q-1.6 ${h * 0.5}-.6 ${h * 0.9}z' fill='#3a2560'/>`
  }).join("")
  const stones = Array.from({ length: 9 }, (_, i) => {
    const [x, y] = at(i, 9)
    const tilt = Math.round(r() * 24 - 12)
    return r() > 0.45
      ? `<path transform='translate(${x} ${y + 1.5}) rotate(${tilt})' d='M-3 0V-5a3 3 0 0 1 6 0V0Z' fill='#4a3577' stroke='#b9a3ee' stroke-width='.6'/>`
      : `<path transform='translate(${x} ${y + 1.5}) rotate(${tilt})' d='M-.9 0V-4.6H-3V-6.4H-.9V-8.6H.9V-6.4H3V-4.6H.9V0Z' fill='#5b438f'/>`
  }).join("")
  const pumpkins = Array.from({ length: 11 }, (_, i) => {
    const [x, y] = at(i, 11)
    const s = (0.75 + r() * 0.45).toFixed(2)
    return (
      `<g transform='translate(${x + 26} ${(y - 1).toFixed(1)}) scale(${s})'><circle r='6.5' fill='#fb923c' opacity='.16'/>` +
      `<ellipse cx='-2' rx='2.8' ry='3.4' fill='#c2611c'/><ellipse cx='2' rx='2.8' ry='3.4' fill='#c2611c'/><ellipse rx='2.6' ry='3.8' fill='#ee8a2f'/>` +
      `<path d='M-.5-3.6q0-2 1.8-2.3' stroke='#8fae6a' stroke-width='1' fill='none'/>` +
      `<path d='M-2.6-1l1.3-1 .2 1.5zM2.6-1l-1.3-1-.2 1.5zM-2.6.9q2.6 2.4 5.2 0q-2.6.9-5.2 0z' fill='#ffe29a'/></g>`
    )
  }).join("")
  return grass + stones + drift(pts, "#3f2868", "#1c1134", "#a78bfa", sparks(3, pts, 50, "#fdba74")) + pumpkins
}

const tile = (body: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${W}' height='${H}' viewBox='0 0 ${W} ${H}'>${body}</svg>`)}")`

// Built the first time a theme is shown, not on every page load.
const BUILD: Record<BannerTheme, () => string> = { normal: normalEdge, christmas: snowEdge, halloween: halloweenEdge }
const EDGES: Partial<Record<BannerTheme, string>> = {}

export function Edge({ theme }: { theme: BannerTheme }) {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-x-0 bottom-0 h-4"
      style={{ backgroundImage: (EDGES[theme] ??= tile(BUILD[theme]())), backgroundSize: `${W}px ${H}px`, backgroundRepeat: "repeat-x", backgroundPosition: "-260px 0" }}
    />
  )
}

/* ───────── Hanging ornament with the lowest logo ───────── */

export function Ornament({ theme }: { theme: BannerTheme }) {
  const id = useId().replace(/:/g, "")
  const fill = (name: string) => `url(#${id}${name})`
  const gold = theme !== "normal"
  return (
    <span aria-hidden className="banner-swing absolute left-1/2 top-0 h-12 w-8 -translate-x-1/2">
      <svg viewBox="0 0 32 48" className="h-12 w-8 overflow-visible">
        <defs>
          <linearGradient id={`${id}t`} x1="0" y1="0" x2="0" y2="16" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#fff" stopOpacity="0.1" />
            <stop offset="1" stopColor={gold ? "#d9b56c" : "#d6ccf5"} />
          </linearGradient>
          <linearGradient id={`${id}m`} x1="0" y1="0" x2="1" y2="0">
            {(gold ? ["#7a5a22", "#f8e2a4", "#b98a3b", "#6b4c1a"] : ["#5d5482", "#f4f1ff", "#a99bd6", "#4a4170"]).map((c, i) => (
              <stop key={i} offset={i / 3} stopColor={c} />
            ))}
          </linearGradient>
          <radialGradient id={`${id}s`} cx="0.34" cy="0.3" r="0.75">
            <stop offset="0" stopColor="#efeaff" />
            <stop offset="0.3" stopColor="#ab90ea" />
            <stop offset="0.72" stopColor="#5f43a6" />
            <stop offset="1" stopColor="#2c1c55" />
          </radialGradient>
        </defs>
        <path d="M16 0V14" stroke={fill("t")} strokeWidth="1" />
        {theme === "halloween" ? (
          <>
            <path d="M16 22c-1-3 0-7 3.5-8.5l1.2 2.2c-2 1-2.4 3.3-2 6z" fill="#7f9a5a" />
            <ellipse cx="9.8" cy="32.5" rx="7" ry="10" fill={fill("s")} />
            <ellipse cx="22.2" cy="32.5" rx="7" ry="10" fill={fill("s")} />
            <ellipse cx="16" cy="32.5" rx="8" ry="11.3" fill={fill("s")} stroke="#2c1c55" strokeWidth="0.5" />
            <path d="M6 37q10 9 20 0" fill="none" stroke="#fb923c" strokeWidth="1.2" opacity="0.75" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="16" cy="15.5" r="2" fill="none" stroke={fill("m")} strokeWidth="1" />
            {theme === "christmas" ? (
              <>
                <rect x="13" y="17" width="6" height="5" rx="0.8" fill={fill("m")} />
                <path d="M14.4 17.5v4M16 17.5v4M17.6 17.5v4" stroke="#6b4c1a" strokeWidth="0.45" />
                <circle cx="16" cy="32.5" r="11.6" fill={fill("s")} />
              </>
            ) : (
              <>
                <rect x="14.5" y="17" width="3" height="4" rx="1" fill={fill("m")} />
                <circle cx="16" cy="32.5" r="11.6" fill={fill("m")} />
                <circle cx="16" cy="32.5" r="9.8" fill={fill("s")} />
              </>
            )}
            <path d="M7.5 37.5a10 10 0 0 0 14 3.5" fill="none" stroke="#d9ccff" strokeWidth="0.9" opacity="0.55" strokeLinecap="round" />
          </>
        )}
        <ellipse cx="11.6" cy="27.2" rx="2.6" ry="1.7" transform="rotate(-38 11.6 27.2)" fill="#fff" opacity="0.75" />
      </svg>
      <span className="absolute left-1/2 top-[32.5px] grid -translate-x-1/2 -translate-y-1/2 place-items-center drop-shadow-[0_0_1px_rgba(240,235,255,0.85)]">
        <Logo size={15} className="brightness-[0.8]" />
      </span>
    </span>
  )
}

/* ───────── Particles (canvas) ───────── */

type P = { x: number; y: number; r: number; a: number; phase: number; v: number; kind: number }

function flake(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath()
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3)
    ctx.moveTo(0, 0)
    ctx.lineTo(0, r)
    ctx.moveTo(0, r * 0.55)
    ctx.lineTo(r * 0.28, r * 0.82)
    ctx.moveTo(0, r * 0.55)
    ctx.lineTo(-r * 0.28, r * 0.82)
  }
  ctx.stroke()
}

function bat(ctx: CanvasRenderingContext2D, s: number, flap: number) {
  const tip = -s * 0.55 * flap
  ctx.beginPath()
  ctx.moveTo(0, -s * 0.18)
  for (const d of [1, -1]) {
    ctx.moveTo(0, -s * 0.18)
    ctx.quadraticCurveTo(d * s * 0.5, -s * 0.6 + tip * 0.4, d * s * 1.3, tip)
    ctx.quadraticCurveTo(d * s * 0.95, s * 0.05, d * s * 0.8, s * 0.28)
    ctx.quadraticCurveTo(d * s * 0.55, 0, d * s * 0.36, s * 0.3)
    ctx.quadraticCurveTo(d * s * 0.2, s * 0.08, 0, s * 0.34)
  }
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(0, 0, s * 0.17, s * 0.32, 0, 0, Math.PI * 2)
  ctx.fill()
}

export function Particles({ theme }: { theme: BannerTheme }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext("2d")!
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let w = 0
    let h = 0
    let raf = 0
    let last = 0
    let items: P[] = []

    const make = (i: number): P => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random(),
      a: 0.2 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
      v: 0.4 + Math.random() * 0.8,
      // christmas: 1 = six-armed flake · halloween: 1 = bat · normal: 1 = four-point sparkle
      kind: i % (theme === "halloween" ? 8 : 6) === 0 ? 1 : 0,
    })

    const paint = (t: number, dt: number) => {
      ctx.clearRect(0, 0, w, h)
      for (const p of items) {
        const wave = Math.sin(t * 1.4 + p.phase)
        ctx.save()
        if (theme === "christmas") {
          p.y += p.v * 11 * dt
          p.x += wave * 5 * dt
          if (p.y > h - 4) Object.assign(p, { y: -6, x: Math.random() * w })
          ctx.translate(p.x, p.y)
          ctx.globalAlpha = p.a
          if (p.kind) {
            ctx.rotate(t * 0.5 + p.phase)
            ctx.strokeStyle = "#eae4ff"
            ctx.lineWidth = 0.8
            flake(ctx, 2.6 + p.r * 2.2)
          } else {
            ctx.fillStyle = "#e6e0ff"
            ctx.beginPath()
            ctx.arc(0, 0, 0.6 + p.r * 1.3, 0, Math.PI * 2)
            ctx.fill()
          }
        } else if (theme === "halloween") {
          if (p.kind) {
            p.x += p.v * 26 * dt * (p.phase > Math.PI ? 1 : -1)
            if (p.x > w + 14) p.x = -14
            if (p.x < -14) p.x = w + 14
            ctx.translate(p.x, 10 + p.r * (h - 30) + wave * 4)
            ctx.globalAlpha = 0.45 + p.r * 0.4
            ctx.fillStyle = "#a78bfa"
            bat(ctx, 4 + p.r * 3, Math.sin(t * 11 * p.v + p.phase))
          } else {
            // embers rising from the ground
            p.y -= p.v * 9 * dt
            p.x += wave * 6 * dt
            if (p.y < -3) Object.assign(p, { y: h - 6, x: Math.random() * w })
            ctx.globalAlpha = p.a * Math.min(1, p.y / h + 0.1)
            ctx.fillStyle = p.r > 0.4 ? "#fdba74" : "#c4b5fd"
            ctx.beginPath()
            ctx.arc(p.x, p.y, 0.5 + p.r, 0, Math.PI * 2)
            ctx.fill()
          }
        } else {
          p.x += p.v * 4 * dt
          p.y -= p.v * 2.5 * dt
          if (p.y < -4 || p.x > w + 4) Object.assign(p, { y: h - 8, x: Math.random() * w })
          ctx.translate(p.x, p.y)
          ctx.globalAlpha = p.a * (0.35 + 0.65 * Math.abs(wave))
          ctx.fillStyle = "#d9ceff"
          ctx.beginPath()
          if (p.kind) {
            const s = 2.4 + p.r * 2.4
            ctx.moveTo(0, -s)
            for (const [x, y] of [[s, 0], [0, s], [-s, 0], [0, -s]]) ctx.quadraticCurveTo(0, 0, x, y)
          } else ctx.arc(0, 0, 0.5 + p.r, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.restore()
      }
    }

    // ~20 fps is enough for slow particles
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      if (now - last < 48) return
      const dt = Math.min((now - last) / 1000 || 0, 0.08)
      last = now
      paint(now / 1000, dt)
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      items = Array.from({ length: Math.max(9, Math.round(w / 48)) }, (_, i) => make(i))
      if (reduce) paint(0, 0)
    }

    resize()
    // no frames while the bar is scrolled out of view
    const visibility = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf)
      if (e.isIntersecting && !reduce) raf = requestAnimationFrame(loop)
    })
    visibility.observe(canvas)
    const observer = new ResizeObserver(() => canvas.clientWidth !== w && resize())
    observer.observe(canvas)
    return () => {
      cancelAnimationFrame(raf)
      visibility.disconnect()
      observer.disconnect()
    }
  }, [theme])

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 -z-10 h-full w-full" />
}
