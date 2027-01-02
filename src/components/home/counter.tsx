"use client"

import { useEffect, useRef } from "react"

/** Counts up to `value` the first time it is seen, then eases to new values. */
export function Counter({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const shown = useRef(0)
  const format = "en-US"

  useEffect(() => {
    const el = ref.current!
    const set = (v: number) => {
      shown.current = v
      el.textContent = Math.round(v).toLocaleString(format)
    }
    let frame = 0
    const run = () => {
      const from = shown.current
      const length = from ? 800 : 1600
      let start = 0
      const step = (now: number) => {
        start ||= now
        const p = Math.min(1, (now - start) / length)
        set(from + (value - from) * (1 - (1 - p) ** 3))
        if (p < 1) frame = requestAnimationFrame(step)
      }
      frame = requestAnimationFrame(step)
    }
    set(shown.current)
    const observer = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      observer.disconnect()
      run()
    })
    observer.observe(el)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [value, format])

  return <span ref={ref} translate="no" className={className} />
}
