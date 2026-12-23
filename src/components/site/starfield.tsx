"use client"

import { useEffect, useRef } from "react"

/**
 * Stars that drift and twinkle. Each layer is painted once; the movement is CSS
 * (transform/opacity), so no frames are drawn from JavaScript.
 */
export function Starfield({ density = 0.00006 }: { density?: number }) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const layers = Array.from(ref.current!.querySelectorAll("canvas"))
    let width = 0

    const paint = () => {
      const { clientWidth: w, clientHeight: h } = layers[0]
      // Mobile browsers fire "resize" while scrolling: only repaint when the width changes.
      if (Math.abs(w - width) < 2) return
      width = w
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      for (const canvas of layers) {
        const ctx = canvas.getContext("2d")!
        canvas.width = w * dpr
        canvas.height = h * dpr
        ctx.scale(dpr, dpr)
        for (let i = Math.round(w * h * density); i > 0; i--) {
          ctx.beginPath()
          ctx.arc(Math.random() * w, Math.random() * h, Math.random() * 1.1 + 0.2, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(214, 200, 255, ${0.25 + Math.random() * 0.55})`
          ctx.fill()
        }
      }
    }

    paint()
    window.addEventListener("resize", paint)
    return () => window.removeEventListener("resize", paint)
  }, [density])

  return (
    <span ref={ref} aria-hidden className="pointer-events-none absolute inset-0">
      <canvas className="stars stars-a" />
      <canvas className="stars stars-b" />
    </span>
  )
}
