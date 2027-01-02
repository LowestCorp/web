"use client"

import { useId } from "react"
import { cn } from "@/lib/utils"
import { Scene } from "./scene"

const ARC = "M 0 72 A 720 72 0 0 1 1440 72"

/**
 * Full-width section with a curved, glowing horizon on top. Alternate `ground` and `sky`.
 * Leave `lazy` off for content that must be measured or is above the fold.
 */
export function Band({
  tone = "ground",
  lazy = true,
  className,
  bodyClassName,
  id,
  children,
}: {
  tone?: "ground" | "sky"
  lazy?: boolean
  className?: string
  bodyClassName?: string
  id?: string
  children: React.ReactNode
}) {
  const key = useId().replace(/:/g, "")
  return (
    <section id={id} className={cn("ui-band", tone === "sky" && "ui-band-sky", className)}>
      <svg viewBox="0 0 1440 288" preserveAspectRatio="none" aria-hidden>
        <defs>
          <linearGradient id={`${key}f`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: "var(--band-lit)" }} />
            <stop offset="0.45" style={{ stopColor: "var(--band-top)" }} />
            <stop offset="1" style={{ stopColor: "var(--band-top)" }} />
          </linearGradient>
          <linearGradient id={`${key}r`} x1="0" y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#7c5cbf" stopOpacity="0" />
            <stop offset="0.5" stopColor="#d9ccff" />
            <stop offset="1" stopColor="#7c5cbf" stopOpacity="0" />
          </linearGradient>
        </defs>
        <g fill="none" vectorEffect="non-scaling-stroke" style={{ opacity: "var(--band-glow)" }}>
          <path d={ARC} stroke={`url(#${key}r)`} strokeWidth="22" opacity="0.08" vectorEffect="non-scaling-stroke" />
          <path d={ARC} stroke={`url(#${key}r)`} strokeWidth="9" opacity="0.14" vectorEffect="non-scaling-stroke" />
        </g>
        <path d={`${ARC} V 288 H 0 Z`} fill={`url(#${key}f)`} />
        <path d={ARC} fill="none" stroke={`url(#${key}r)`} strokeWidth="1.4" style={{ opacity: "calc(0.35 + var(--band-glow) * 0.5)" }} vectorEffect="non-scaling-stroke" />
      </svg>
      <span aria-hidden className="amb-rim" />
      <Scene lazy={lazy} className={cn("ui-band-body", bodyClassName)}>{children}</Scene>
    </section>
  )
}
