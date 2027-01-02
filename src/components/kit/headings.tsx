"use client"

import { Fragment, type ReactNode } from "react"
import { cn } from "@/lib/utils"
import { Reveal } from "./reveal"

/** "Serious *Moderation*": starred words get the accent gradient. */
export function Accent({ text, base }: { text: string; base?: string }) {
  return (
    <>
      {text.split(/(\*[^*]+\*)/g).map((part, i) =>
        !part ? null : part.startsWith("*") ? (
          <span key={i} className="ui-accent">{part.slice(1, -1)}</span>
        ) : base && part.trim() ? (
          <span key={i} className={base}>{part}</span>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  )
}

export function Medallion({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("ui-hairline grid h-16 w-16 place-items-center rounded-full bg-gradient-to-b from-brand-400/25 to-brand-900/40 text-brand-100 shadow-[0_0_44px_-10px_rgba(155,127,224,0.75)]", className)}>
      {children}
    </span>
  )
}

/** Centred heading for a section of a page (h2). */
export function SectionHead({ icon, title, subtitle, className }: { icon?: ReactNode; title: string; subtitle?: string; className?: string }) {
  return (
    <Reveal className={cn("flex flex-col items-center px-5 text-center", className)}>
      {icon && <Medallion className="mb-6">{icon}</Medallion>}
      <h2 className="max-w-3xl text-balance font-display text-[30px] font-semibold leading-[1.12] tracking-[-0.025em] md:text-[42px]">
        <Accent text={title} base="ui-title" />
      </h2>
      {subtitle && <p className="mt-4 max-w-xl text-balance text-[15.5px] leading-relaxed text-white/55 md:text-[17px]">{subtitle}</p>}
    </Reveal>
  )
}

/**
 * Top of an inner page (h1). Default: icon chip, title and lead on the left, `aside`
 * (search, ID input) bottom-right on large screens. `center` for hero-like pages.
 */
export function PageHeader({
  icon,
  title,
  lead,
  aside,
  center,
  className,
  children,
}: {
  icon?: ReactNode
  title: string
  lead?: ReactNode
  aside?: ReactNode
  center?: boolean
  className?: string
  children?: ReactNode
}) {
  return (
    <header className={cn("mx-auto w-full max-w-[1200px] px-5 pb-8 pt-10 md:px-10 md:pt-16", className)}>
      <div className={cn("ui-rise flex flex-col gap-6", center ? "items-center text-center" : "lg:flex-row lg:items-end lg:justify-between")}>
        <div className={cn("min-w-0", center && "flex flex-col items-center")}>
          {icon && (
            <span className="ui-hairline mb-5 grid h-11 w-11 place-items-center rounded-xl bg-brand-500/15 text-brand-200">{icon}</span>
          )}
          <h1 className="text-balance font-display text-[32px] font-semibold leading-[1.1] tracking-[-0.03em] md:text-[44px]">
            <Accent text={title} base="ui-title" />
          </h1>
          {lead && <p className="mt-3 max-w-[540px] text-[15px] leading-relaxed text-white/55 md:text-base">{lead}</p>}
        </div>
        {aside && <div className="w-full min-w-0 lg:w-auto lg:min-w-[360px]">{aside}</div>}
      </div>
      {children}
      <hr className="mt-8 h-px border-0 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
    </header>
  )
}
