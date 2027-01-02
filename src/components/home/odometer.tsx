"use client"

import { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"

/** Number whose digits roll into place once it is seen, and roll again when it changes. */
export function Odometer({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [seen, setSeen] = useState(false)
  const text = value.toLocaleString("en-US")

  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      setSeen(true)
      observer.disconnect()
    })
    observer.observe(ref.current!)
    return () => observer.disconnect()
  }, [])

  return (
    <span ref={ref} translate="no" className={cn("h-odo notranslate", className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="h-odo-row">
        {text.split("").map((c, i) => {
          // Keyed from the right so digits keep their column when the number grows.
          const key = text.length - i
          return /\d/.test(c) ? (
            <span key={key} className="h-odo-cell">
              <span className="h-odo-strip" style={{ transform: `translateY(${seen ? -Number(c) * 10 : 0}%)`, transitionDelay: `${i * 0.07}s` }}>
                {Array.from({ length: 10 }, (_, d) => <span key={d}>{d}</span>)}
              </span>
            </span>
          ) : (
            <span key={key}>{c}</span>
          )
        })}
      </span>
    </span>
  )
}
