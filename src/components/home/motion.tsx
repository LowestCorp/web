"use client"

import { useEffect, useRef, useState, type RefObject } from "react"
import { useInView, useReducedMotion } from "framer-motion"
import { cn } from "@/lib/utils"
import "./home.css"

/** Pauses off-screen animations; lazy blocks also skip layout and paint. */
export function Scene({ lazy, height, children }: { lazy?: boolean; height?: number; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current!
    const observer = new IntersectionObserver(([e]) => el.toggleAttribute("data-off", !e.isIntersecting), { rootMargin: "80px" })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return <div ref={ref} className={cn("scene", lazy && "scene-lazy")} style={height ? { containIntrinsicSize: `auto ${height}px` } : undefined}>{children}</div>
}

export function useActive(ref: RefObject<Element | null>) {
  const inView = useInView(ref)
  const reduced = useReducedMotion()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  return mounted && inView && !reduced
}
