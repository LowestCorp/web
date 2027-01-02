"use client"

import { useEffect, useRef, type HTMLAttributes } from "react"
import { cn } from "@/lib/utils"

/** Pauses CSS animations inside while off-screen; `lazy` also skips layout and paint. */
export function Scene({ lazy, className, ...rest }: HTMLAttributes<HTMLDivElement> & { lazy?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current!
    const observer = new IntersectionObserver(([e]) => el.toggleAttribute("data-ui-off", !e.isIntersecting), { rootMargin: "100px" })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return <div ref={ref} data-ui-scene="" className={cn(lazy && "ui-lazy", className)} {...rest} />
}
