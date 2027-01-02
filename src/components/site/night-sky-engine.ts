/*
 * The night over the horizon, drawn on one canvas at ~30 fps. The aurora is painted very small
 * and stretched (that is what makes it soft and cheap); stars and lines are drawn on top.
 * The loop stops while the tab is hidden. Weak devices (data-lite) get less of it, same motion.
 */
import { SHAPES } from "./night-sky-shapes"

type Star = { x: number; y: number; r: number; depth: number; phase: number; speed: number }
type Meteor = { x: number; y: number; vx: number; vy: number; age: number; life: number }

const TAU = Math.PI * 2
const rand = (a: number, b: number) => a + Math.random() * (b - a)

// Aurora colours, and how strongly each curtain shows in each section (they take turns).
const COLORS = ["139, 92, 246", "99, 102, 241", "192, 132, 252"]
const MOODS = [
  [1, 0.75, 0.45],
  [0.45, 1, 0.4],
  [0.8, 0.35, 0.85],
  [0.6, 0.85, 0.3],
]
// Each curtain: where its lower hem hangs, how tall it is, and how it folds.
const CURTAINS = [
  { y: 0.46, h: 0.44, wave: 0.085, k: 5.2, speed: 0.19, alpha: 0.66 },
  { y: 0.66, h: 0.36, wave: 0.11, k: 3.6, speed: -0.13, alpha: 0.52 },
  { y: 0.3, h: 0.3, wave: 0.06, k: 7.4, speed: 0.27, alpha: 0.42 },
]

function canvas(w: number, h: number) {
  const c = document.createElement("canvas")
  c.width = w
  c.height = h
  return c
}

/** One vertical ray of a curtain: faint at the top, bright at the hem, gone just under it. */
function ray(color: string) {
  const c = canvas(1, 128)
  const ctx = c.getContext("2d")!
  const g = ctx.createLinearGradient(0, 0, 0, 128)
  g.addColorStop(0, `rgba(${color}, 0)`)
  g.addColorStop(0.55, `rgba(${color}, 0.22)`)
  g.addColorStop(0.86, `rgba(${color}, 0.7)`)
  g.addColorStop(0.93, "rgba(181, 160, 252, 0.88)")
  g.addColorStop(1, `rgba(${color}, 0)`)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 1, 128)
  return c
}

function glow(color: string) {
  const c = canvas(32, 32)
  const ctx = c.getContext("2d")!
  const g = ctx.createRadialGradient(16, 16, 0, 16, 16, 16)
  g.addColorStop(0, "rgba(255, 255, 255, 1)")
  g.addColorStop(0.18, `rgba(${color}, 0.9)`)
  g.addColorStop(0.5, `rgba(${color}, 0.18)`)
  g.addColorStop(1, `rgba(${color}, 0)`)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 32, 32)
  return c
}

export function startSky(view: HTMLCanvasElement) {
  const ctx = view.getContext("2d")
  if (!ctx) return
  const lite = document.documentElement.hasAttribute("data-lite")
  const interval = lite ? 48 : 32
  const cell = lite ? 9 : 6
  const rays = COLORS.map(ray)
  const dot = glow("196, 181, 253")
  const aurora = canvas(1, 1)
  const soft = aurora.getContext("2d")!

  let w = 0
  let h = 0
  let stars: Star[] = []
  let meteors: Meteor[] = []
  let frame = 0
  let last = 0
  let time = rand(0, 100)
  let nextMeteor = 1.5
  let mood = 0
  let moodCheck = 0
  const weights = [...MOODS[0]]
  const mouse = { x: -1e4, y: -1e4 }

  // The constellation being drawn: the mask first, then it returns every other time.
  let shape = 0
  let turn = 0
  let born = -1
  let place = { x: 0, y: 0, size: 0 }
  const DRAW = 7
  const HOLD = 6
  const FADE = 3
  const REST = 3

  const resize = () => {
    const width = view.clientWidth
    const height = view.clientHeight
    if (!width || !height) return
    const dpr = Math.min(window.devicePixelRatio || 1, lite ? 1 : 1.25)
    // Stars are only scattered again when the width changes (phones resize while scrolling).
    const scatter = Math.abs(width - w) > 1
    w = width
    h = height
    view.width = Math.round(w * dpr)
    view.height = Math.round(h * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    aurora.width = Math.ceil(w / cell)
    aurora.height = Math.ceil(h / cell)
    if (!scatter) return
    const amount = Math.min(1, (w * h) / 1_000_000) * (lite ? 0.55 : 1)
    stars = [
      { count: 150, r: [0.5, 0.9], depth: 0.04 },
      { count: 60, r: [0.9, 1.4], depth: 0.1 },
      { count: 22, r: [1.5, 2.3], depth: 0.22 },
    ].flatMap(layer =>
      Array.from({ length: Math.max(8, Math.round(layer.count * amount)) }, () => ({
        x: Math.random(),
        y: Math.random(),
        r: rand(layer.r[0], layer.r[1]),
        depth: layer.depth,
        phase: rand(0, TAU),
        speed: rand(0.5, 1.8),
      })),
    )
    born = -1
  }

  const paintAurora = () => {
    const aw = aurora.width
    const ah = aurora.height
    soft.clearRect(0, 0, aw, ah)
    soft.globalCompositeOperation = "lighter"
    const lift = Math.sin(window.scrollY * 0.0009) * 0.05
    CURTAINS.forEach((c, i) => {
      for (let x = 0; x < aw; x++) {
        const u = x / aw
        const t = time * c.speed
        // Folds travel sideways; where the cloth turns, it bunches up and shines.
        const fold = u * c.k + t * 2.4 + Math.sin(u * c.k * 0.7 - t * 1.7) * 1.3
        const hem = (c.y + lift + Math.sin(fold) * c.wave + Math.sin(u * 2.3 - t) * c.wave * 0.8) * ah
        const pleat = 0.55 + 0.45 * Math.cos(fold)
        const streak = 0.3 + 0.9 * (0.5 + 0.5 * Math.sin(u * 84 + Math.sin(u * 17 + t * 3) * 3 + t * 6)) ** 2
        // Quieter behind the middle of the page, where the text is.
        const calm = 0.5 + 0.5 * Math.min(1, Math.abs(u - 0.5) * 2.4)
        const alpha = c.alpha * weights[i] * calm * (0.35 + 0.65 * pleat) * streak
        const tall = c.h * ah * (0.65 + 0.35 * Math.sin(u * 9 + t * 2.2 + i))
        soft.globalAlpha = Math.min(1, alpha)
        soft.drawImage(rays[i], x, hem - tall * 0.86, 1, tall)
      }
    })
    soft.globalAlpha = 1
    ctx.drawImage(aurora, 0, 0, aw * cell, ah * cell)
  }

  const position = (s: Star) => {
    const drift = time * s.depth * 14
    const y = (((s.y * h - window.scrollY * s.depth + drift * 0.35) % h) + h) % h
    const x = (((s.x * w - drift) % w) + w) % w
    return [x, y] as const
  }

  const paintStars = () => {
    const near: [number, number, number][] = []
    for (const s of stars) {
      const [x, y] = position(s)
      const alpha = 0.35 + 0.6 * (0.5 + 0.5 * Math.sin(time * s.speed + s.phase))
      ctx.globalAlpha = alpha
      if (s.r > 1.45) {
        const size = s.r * 6
        ctx.drawImage(dot, x - size / 2, y - size / 2, size, size)
      } else {
        ctx.fillStyle = s.r > 0.9 ? "#e6e0ff" : "#b9a8ee"
        ctx.fillRect(x - s.r / 2, y - s.r / 2, s.r, s.r)
      }
      const d = Math.hypot(x - mouse.x, y - mouse.y)
      if (d < 150) near.push([x, y, d])
    }
    // Lines from the pointer to the stars around it, and between those stars.
    ctx.lineWidth = 0.7
    ctx.strokeStyle = "#c4b5fd"
    near.sort((a, b) => a[2] - b[2])
    near.slice(0, 9).forEach(([x, y, d], i, list) => {
      ctx.globalAlpha = (1 - d / 150) * 0.55
      ctx.beginPath()
      ctx.moveTo(mouse.x, mouse.y)
      ctx.lineTo(x, y)
      for (const [x2, y2] of list.slice(i + 1)) {
        if (Math.hypot(x - x2, y - y2) > 100) continue
        ctx.moveTo(x, y)
        ctx.lineTo(x2, y2)
      }
      ctx.stroke()
    })
  }

  const nextShape = () => {
    turn++
    shape = turn % 2 === 0 ? 0 : 1 + ((turn >> 1) % (SHAPES.length - 1))
    born = -1
  }

  const paintConstellation = () => {
    if (born < 0) {
      born = time
      // Beside the text on wide screens, high in a corner on narrow ones.
      const wide = w > 900
      const size = wide ? Math.min(300, w * 0.2) : w * 0.26
      const left = turn % 2 === 0
      place = {
        size,
        x: left ? (wide ? w * 0.04 : 12) : w - size - (wide ? w * 0.04 : 12),
        y: wide ? rand(0.14, 0.42) * h : rand(0.09, 0.12) * h,
      }
    }
    const age = time - born
    if (age > DRAW + HOLD + FADE + REST) return nextShape()
    const fade = age < DRAW + HOLD ? 1 : Math.max(0, 1 - (age - DRAW - HOLD) / FADE)
    if (!fade) return
    const paths = SHAPES[shape]
    const total = paths.reduce((n, p) => n + p.length - 1, 0)
    let budget = Math.min(1, age / DRAW) * total
    const at = ([x, y]: readonly [number, number]) => [place.x + x * place.size, place.y + y * place.size] as const
    const strength = w > 900 ? 1 : 0.45

    ctx.strokeStyle = "#cbbcff"
    ctx.lineWidth = 1
    for (const path of paths) {
      if (budget <= 0) break
      ctx.globalAlpha = 0.5 * fade * strength
      ctx.beginPath()
      let [px, py] = at(path[0])
      ctx.moveTo(px, py)
      const nodes: [number, number][] = [[px, py]]
      for (let i = 1; i < path.length && budget > 0; i++, budget--) {
        const [x, y] = at(path[i])
        const part = Math.min(1, budget)
        const ex = px + (x - px) * part
        const ey = py + (y - py) * part
        ctx.lineTo(ex, ey)
        nodes.push([ex, ey])
        px = x
        py = y
      }
      ctx.stroke()
      ctx.globalAlpha = fade * strength
      nodes.forEach(([x, y], i) => {
        // The newest point is the pen: brighter while it draws.
        const size = i === nodes.length - 1 && budget <= 0 && age < DRAW ? 18 : 9
        ctx.drawImage(dot, x - size / 2, y - size / 2, size, size)
      })
    }
  }

  const paintMeteors = (dt: number) => {
    nextMeteor -= dt
    if (nextMeteor <= 0) {
      nextMeteor = rand(3.5, 8)
      const dir = Math.random() < 0.5 ? -1 : 1
      const speed = rand(520, 820)
      const angle = rand(0.28, 0.55)
      meteors.push({ x: w * rand(0.15, 0.85), y: h * rand(0, 0.45), vx: Math.cos(angle) * speed * dir, vy: Math.sin(angle) * speed, age: 0, life: rand(0.7, 1.2) })
    }
    meteors = meteors.filter(m => m.age < m.life)
    for (const m of meteors) {
      m.age += dt
      m.x += m.vx * dt
      m.y += m.vy * dt
      const alpha = Math.max(0, Math.sin((Math.PI * m.age) / m.life))
      const tx = m.x - m.vx * 0.22
      const ty = m.y - m.vy * 0.22
      const tail = ctx.createLinearGradient(m.x, m.y, tx, ty)
      tail.addColorStop(0, "rgba(255, 255, 255, 0.95)")
      tail.addColorStop(0.25, "rgba(196, 181, 253, 0.55)")
      tail.addColorStop(1, "rgba(139, 92, 246, 0)")
      ctx.globalAlpha = alpha
      ctx.strokeStyle = tail
      ctx.lineWidth = 1.8
      ctx.beginPath()
      ctx.moveTo(m.x, m.y)
      ctx.lineTo(tx, ty)
      ctx.stroke()
      ctx.drawImage(dot, m.x - 7, m.y - 7, 14, 14)
    }
  }

  /** Which section is in the middle of the screen decides the colours. */
  const readMood = () => {
    let passed = 0
    for (const band of document.querySelectorAll(".ui-band")) if (band.getBoundingClientRect().top < window.innerHeight / 2) passed++
    mood = passed % MOODS.length
  }

  const draw = (now: number) => {
    frame = requestAnimationFrame(draw)
    if (now - last < interval) return
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0.033
    last = now
    time += dt
    if ((moodCheck -= dt) <= 0) {
      moodCheck = 0.4
      readMood()
    }
    for (let i = 0; i < weights.length; i++) weights[i] += (MOODS[mood][i] - weights[i]) * Math.min(1, dt * 1.2)

    ctx.clearRect(0, 0, w, h)
    ctx.globalAlpha = 1
    paintAurora()
    paintStars()
    paintConstellation()
    paintMeteors(dt)
    ctx.globalAlpha = 1
  }

  const run = () => {
    cancelAnimationFrame(frame)
    last = 0
    if (!document.hidden) frame = requestAnimationFrame(draw)
  }
  const move = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return
    mouse.x = e.clientX
    mouse.y = e.clientY
  }
  const leave = () => {
    mouse.x = mouse.y = -1e4
  }

  resize()
  const sizes = new ResizeObserver(resize)
  sizes.observe(view)
  document.addEventListener("visibilitychange", run)
  window.addEventListener("pointermove", move, { passive: true })
  document.documentElement.addEventListener("pointerleave", leave)
  run()

  return () => {
    cancelAnimationFrame(frame)
    sizes.disconnect()
    document.removeEventListener("visibilitychange", run)
    window.removeEventListener("pointermove", move)
    document.documentElement.removeEventListener("pointerleave", leave)
  }
}
