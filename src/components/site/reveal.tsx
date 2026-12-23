"use client"

import { motion, type HTMLMotionProps } from "framer-motion"

/** Aparece desde abajo al entrar en pantalla. */
export function Reveal({ delay = 0, y = 18, className, children, ...rest }: HTMLMotionProps<"div"> & { delay?: number; y?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  )
}

/** Título de sección con icono en burbuja y palabras resaltadas entre *asteriscos*. */
export function SectionHeading({ icon, title, subtitle }: { icon: React.ReactNode; title: string; subtitle?: string }) {
  const parts = title.split(/(\*[^*]+\*)/g)
  return (
    <Reveal className="flex flex-col items-center text-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.5 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.12 }}
        className="relative grid h-14 w-14 place-items-center rounded-full border border-white/10 bg-gradient-to-b from-white/[0.08] to-white/[0.02] text-brand-200 shadow-[0_0_40px_-8px_rgba(124,92,191,0.6)]">
        {icon}
      </motion.div>
      <h2 className="mt-6 font-display text-3xl font-semibold tracking-tight md:text-[40px]">
        {parts.map((p, i) =>
          p.startsWith("*") ? (
            <span key={i} className="text-brand-200">
              {p.slice(1, -1)}
            </span>
          ) : (
            <span key={i}>{p}</span>
          ),
        )}
      </h2>
      {subtitle && <p className="mt-3 max-w-xl text-[15px] text-white/50">{subtitle}</p>}
    </Reveal>
  )
}
