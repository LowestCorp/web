"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { ArrowRight, SquareTerminal } from "lucide-react"
import { cn } from "@/lib/utils"
import { Reveal } from "@/components/site/reveal"

/** Tarjeta del bento con borde suave y brillo que sigue al mouse. */
export function Card({ className, children, delay = 0 }: { className?: string; children: React.ReactNode; delay?: number }) {
  return (
    <Reveal delay={delay} className={cn("h-full", className)}>
      <div
        onMouseMove={e => {
          const r = e.currentTarget.getBoundingClientRect()
          e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`)
          e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`)
        }}
        className="group relative h-full overflow-hidden rounded-[28px] border border-white/[0.07] bg-gradient-to-b from-white/[0.035] to-white/[0.01] [background-image:radial-gradient(400px_circle_at_var(--mx,50%)_var(--my,0%),rgba(124,92,191,0.10),transparent_60%)]"
      >
        {children}
      </div>
    </Reveal>
  )
}

export function CardText({ title, text, className }: { title: string; text: string; className?: string }) {
  return (
    <div className={cn("p-7", className)}>
      <h3 className="font-display text-xl font-medium text-brand-200">{title}</h3>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/50">{text}</p>
    </div>
  )
}

/** Píldora "N+ more commands →" con brillo que recorre el borde. */
export function MorePill({ count, href }: { count: string; href: string }) {
  return (
    <Reveal className="mt-12 flex justify-center">
      <Link
        href={href}
        className="group relative inline-flex items-center gap-3 overflow-hidden rounded-full border border-white/10 bg-white/[0.03] px-5 py-2.5 text-sm"
      >
        <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-brand-300/15 to-transparent transition-transform duration-1000 group-hover:translate-x-full" />
        <SquareTerminal className="h-4 w-4 text-brand-300" />
        <span>
          <span className="text-brand-200">{count}</span> more commands
        </span>
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </Link>
    </Reveal>
  )
}

/** Onda de puntos que separa secciones. */
export function DotWave() {
  return (
    <div className="pointer-events-none relative my-10 h-40 overflow-hidden opacity-60 [mask-image:linear-gradient(90deg,transparent,black_20%,black_80%,transparent)]">
      <motion.svg
        viewBox="0 0 1200 160"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-[200%]"
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
      >
        <defs>
          <pattern id="dots" width="6" height="6" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="0.9" fill="rgba(196,181,253,0.5)" />
          </pattern>
        </defs>
        <path d="M0 110 C 150 40, 300 40, 450 90 S 750 150, 900 90 S 1100 30, 1200 80 V160 H0 Z" fill="url(#dots)" />
      </motion.svg>
    </div>
  )
}
