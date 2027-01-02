"use client"

import type { CSSProperties, ReactNode } from "react"
import { cn } from "@/lib/utils"
import { Scene } from "./scene"

/** Endless row. `duration` is seconds per loop; content must be wider than the screen. */
export function Marquee({
  children,
  duration = 60,
  gap = 20,
  reverse,
  className,
}: {
  children: ReactNode
  duration?: number
  gap?: number
  reverse?: boolean
  className?: string
}) {
  return (
    <Scene className={cn("ui-marquee", reverse && "ui-marquee-reverse", className)} style={{ "--duration": `${duration}s`, "--gap": `${gap}px` } as CSSProperties}>
      <div className="ui-marquee-row">
        <div className="ui-marquee-track">{children}</div>
        <div className="ui-marquee-track" aria-hidden>{children}</div>
      </div>
    </Scene>
  )
}
