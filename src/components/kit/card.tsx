"use client"

import type { HTMLAttributes } from "react"
import { cn } from "@/lib/utils"
import { Reveal } from "./reveal"

/** Bento card: gradient hairline plus a corner spotlight on pointer devices (needs <Spotlight/>, mounted in Shell). */
export function SpotCard({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div data-spot="" className={cn("ui-card", className)} {...rest}>
      <span aria-hidden className="ui-spot" />
      {children}
    </div>
  )
}

export function BentoCard({ className, cardClassName, delay, children }: { className?: string; cardClassName?: string; delay?: number; children: React.ReactNode }) {
  return (
    <Reveal delay={delay} className={cn("min-w-0", className)}>
      <SpotCard className={cn("h-full", cardClassName)}>{children}</SpotCard>
    </Reveal>
  )
}

export function CardText({ title, text, className }: { title: string; text: string; className?: string }) {
  return (
    <div className={cn("px-7 py-7 md:px-9 md:py-9", className)}>
      <h3 className="font-display text-[21px] font-semibold tracking-tight text-brand-200 lg:text-[23px]">{title}</h3>
      <p className="mt-2.5 max-w-md text-[14.5px] leading-[1.75] text-white/60">{text}</p>
    </div>
  )
}
