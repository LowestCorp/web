"use client"

import { cn } from "@/lib/utils"

/** Cinta infinita con bordes difuminados. */
export function Marquee({
  children,
  speed = 40,
  reverse = false,
  className,
}: {
  children: React.ReactNode
  speed?: number
  reverse?: boolean
  className?: string
}) {
  return (
    <div
      className={cn("marquee group relative flex overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]", className)}
    >
      {[0, 1].map(i => (
        <div
          key={i}
          aria-hidden={i === 1}
          className="marquee-track flex shrink-0 items-center gap-4 pr-4 group-hover:[animation-play-state:paused]"
          style={{ animation: `marquee ${speed}s linear infinite${reverse ? " reverse" : ""}` }}
        >
          {children}
        </div>
      ))}
    </div>
  )
}
