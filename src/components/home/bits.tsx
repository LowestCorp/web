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
        className="group relative h-full overflow-hidden rounded-[36px] border border-white/[0.07] bg-gradient-to-b from-white/[0.035] to-white/[0.01] [background-image:radial-gradient(400px_circle_at_var(--mx,50%)_var(--my,0%),rgba(124,92,191,0.10),transparent_60%)]"
      >
        {children}
      </div>
    </Reveal>
  )
}

export function CardText({ title, text, className }: { title: string; text: string; className?: string }) {
  return (
    <div className={cn("px-7 pt-7 md:px-9 md:pt-9", className)}>
      <h3 className="font-display text-[21px] font-medium tracking-tight text-brand-200 lg:text-[23px]">{title}</h3>
      <p className="mt-3 max-w-sm text-[15px] leading-[175%] text-white/60">{text}</p>
    </div>
  )
}

/** Luz que da vueltas por el borde de una píldora (como en bleed). */
export function BorderBeam({ color = "#c4b5fd" }: { color?: string }) {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
      style={{ WebkitMask: `linear-gradient(${color}, transparent 50%)`, mask: `linear-gradient(${color}, transparent 50%)` }}
    >
      <span
        className="absolute left-1/2 top-0 aspect-square w-[200%] animate-[beam-spin_4s_linear_infinite]"
        style={{ background: `conic-gradient(from 0deg, transparent 0 340deg, ${color} 360deg)`, translate: "-50% -15%" }}
      />
    </span>
  )
}

/** Píldora "N+ more commands →" con la luz recorriendo el borde. */
export function MorePill({ count, href }: { count: string; href: string }) {
  return (
    <Reveal className="mt-12 flex justify-center">
      <Link
        href={href}
        className="group relative inline-flex items-center gap-3 rounded-full p-px text-sm transition-transform active:scale-[0.98]"
      >
        <BorderBeam />
        <span className="absolute inset-0 rounded-full border border-white/10" />
        <span className="relative inline-flex items-center gap-3 rounded-full bg-[#0d0b12] px-5 py-2.5 transition-colors group-hover:bg-[#13101b]">
          <SquareTerminal className="h-4 w-4 text-brand-300" />
          <span>
            <span className="text-brand-200">{count}</span> more commands
          </span>
          <ArrowRight className="h-4 w-4 text-brand-200 transition-transform group-hover:translate-x-1" />
        </span>
      </Link>
    </Reveal>
  )
}

/** Cinta de puntos ondulada que separa secciones (como los divisores de bleed). */
export function DotWave({ flip = false }: { flip?: boolean }) {
  const rows = 14
  const curve = (o: number) => {
    const y = (x: number) => 60 + o * 4 + Math.sin((x / 1200) * Math.PI * 2 + (flip ? Math.PI : 0) + o * 0.05) * 38
    let d = `M0 ${y(0).toFixed(1)}`
    for (let x = 20; x <= 1200; x += 20) d += ` L${x} ${y(x).toFixed(1)}`
    return d
  }
  return (
    <div className="pointer-events-none relative my-6 h-44 overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_18%,black_82%,transparent)]">
      <motion.svg
        viewBox="0 0 1200 176"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.4 }}
      >
        {Array.from({ length: rows }, (_, i) => (
          <path
            key={i}
            d={curve(i)}
            fill="none"
            stroke="rgba(196,181,253,0.55)"
            strokeWidth={1.1}
            strokeDasharray="1 4"
            strokeLinecap="round"
            opacity={0.15 + 0.35 * Math.sin((i / (rows - 1)) * Math.PI)}
            className="animate-[dash-flow_6s_linear_infinite]"
          />
        ))}
      </motion.svg>
    </div>
  )
}
