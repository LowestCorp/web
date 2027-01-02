"use client"

import { useEffect } from "react"

/** One delegated listener: lights the card corner nearest to the pointer. */
export function Spotlight() {
  useEffect(() => {
    if (document.documentElement.hasAttribute("data-lite") || !matchMedia("(hover: hover) and (pointer: fine)").matches) return
    const move = (e: PointerEvent) => {
      const card = (e.target as Element).closest?.<HTMLElement>("[data-spot]")
      if (!card) return
      const r = card.getBoundingClientRect()
      const x = e.clientX - r.left > r.width / 2 ? "100%" : "0%"
      const y = e.clientY - r.top > r.height / 2 ? "100%" : "0%"
      const key = x + y
      if (card.dataset.corner === key) return
      card.dataset.corner = key
      card.style.setProperty("--sx", x)
      card.style.setProperty("--sy", y)
    }
    document.addEventListener("pointermove", move, { passive: true })
    return () => document.removeEventListener("pointermove", move)
  }, [])
  return null
}
