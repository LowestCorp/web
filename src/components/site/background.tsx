"use client"

import { useEffect, useRef } from "react"
import { Starfield } from "./starfield"

/**
 * Two backgrounds: the home has side glows and drifting stars over the first screen;
 * every other page gets a calm violet gradient that breathes slowly (no canvas).
 */
export function SiteBackground({ home }: { home: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!home || !el) return
    const observer = new IntersectionObserver(([e]) => el.toggleAttribute("data-off", !e.isIntersecting))
    observer.observe(el)
    return () => observer.disconnect()
  }, [home])
  return home ? (
    <div key="home" ref={ref} aria-hidden className="bg-fade pointer-events-none absolute inset-x-0 top-0 -z-10 h-screen min-h-[640px] overflow-hidden">
      <span className="bg-glow bg-glow-left" />
      <span className="bg-glow bg-glow-right" />
      <Starfield />
      <span className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-b from-transparent to-[#07060b]" />
    </div>
  ) : (
    <div key="page" aria-hidden className="bg-fade pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-gradient-to-b from-[#110d1c] via-[#0a0810] to-[#07060b]">
      <span className="bg-glow bg-glow-top" />
      <span className="bg-glow bg-glow-corner" />
    </div>
  )
}
