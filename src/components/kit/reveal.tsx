"use client"

import { useEffect, useRef, type CSSProperties, type HTMLAttributes } from "react"
import { cn } from "@/lib/utils"

let observer: IntersectionObserver | null = null

const watch = (el: Element) => {
  // Only what is still below the screen starts hidden, so nothing depends on JS to be seen.
  if (el.getBoundingClientRect().top < window.innerHeight) return
  el.setAttribute("data-wait", "")
  observer ??= new IntersectionObserver(
    entries => {
      for (const e of entries) {
        if (!e.isIntersecting) continue
        e.target.setAttribute("data-in", "")
        observer!.unobserve(e.target)
      }
    },
    { rootMargin: "0px 0px -40px 0px" },
  )
  observer.observe(el)
  return () => observer!.unobserve(el)
}

/** Fades content up once when it scrolls into view. `delay` is in seconds. */
export function Reveal({ delay = 0, className, style, ...rest }: HTMLAttributes<HTMLDivElement> & { delay?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => watch(ref.current!), [])
  return <div ref={ref} className={cn("ui-reveal", className)} style={{ "--delay": `${delay}s`, ...style } as CSSProperties} {...rest} />
}
