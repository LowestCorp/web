"use client"

import { useEffect, useRef } from "react"

/** Fondo de estrellas que titilan y se mueven muy lento (canvas, barato). */
export function Starfield({ density = 0.00012 }: { density?: number }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext("2d")!
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let w = 0
    let h = 0
    let raf = 0
    let visible = true
    let stars: { x: number; y: number; r: number; a: number; s: number; v: number }[] = []

    const paint = () => {
      ctx.clearRect(0, 0, w, h)
      for (const st of stars) {
        const alpha = 0.2 + Math.abs(Math.sin(st.a)) * 0.5
        ctx.beginPath()
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(214, 200, 255, ${alpha})`
        ctx.fill()
      }
    }

    const draw = () => {
      for (const st of stars) {
        st.a += st.s
        st.y -= st.v
        if (st.y < -2) {
          st.y = h + 2
          st.x = Math.random() * w
        }
      }
      paint()
      raf = requestAnimationFrame(draw)
    }

    // Reduced motion: a single still frame. Offscreen: no frames at all.
    const run = () => {
      cancelAnimationFrame(raf)
      if (reduce) paint()
      else if (visible) draw()
    }

    const resize = () => {
      // En móvil la barra del navegador dispara "resize" al hacer scroll: solo rehacer si cambia el ancho.
      if (w && Math.abs(canvas.clientWidth - w) < 2 && Math.abs(canvas.clientHeight - h) < 160) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = Math.round(w * h * density)
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.1 + 0.2,
        a: Math.random() * Math.PI,
        s: Math.random() * 0.015 + 0.003,
        v: Math.random() * 0.06 + 0.01,
      }))
      run()
    }

    resize()
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      run()
    })
    observer.observe(canvas)
    window.addEventListener("resize", resize)
    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      window.removeEventListener("resize", resize)
    }
  }, [density])

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />
}
