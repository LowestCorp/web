"use client"

import { animate, useInView, useMotionValue, useReducedMotion, useTransform, motion } from "framer-motion"
import { useEffect, useRef } from "react"
import { useLocale } from "@/components/site/locale"

/** Número que sube animado hasta `value` y se actualiza en vivo. */
export function Counter({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })
  const mv = useMotionValue(0)
  const reduced = useReducedMotion()
  const format = useLocale() === "es" ? "es-MX" : "en-US"
  const text = useTransform(mv, v => Math.round(v).toLocaleString(format))

  useEffect(() => {
    if (!inView) return
    if (reduced) return mv.set(value)
    const controls = animate(mv, value, { duration: mv.get() === 0 ? 1.6 : 0.8, ease: [0.22, 1, 0.36, 1] })
    return controls.stop
  }, [value, inView, mv, reduced])

  return <motion.span ref={ref} className={className}>{text}</motion.span>
}
