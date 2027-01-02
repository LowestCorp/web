"use client"

import { useEffect, useState, type RefObject } from "react"

/** True when the element is on screen, the tab is visible and motion is welcome. */
export function useActive(ref: RefObject<Element | null>) {
  const [active, setActive] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || document.documentElement.hasAttribute("data-lite")) return
    let seen = false
    const update = () => setActive(seen && !document.hidden)
    const observer = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting
      update()
    })
    observer.observe(el)
    document.addEventListener("visibilitychange", update)
    return () => {
      observer.disconnect()
      document.removeEventListener("visibilitychange", update)
    }
  }, [ref])
  return active
}

/** Low-end devices, data saver and reduced motion. Set on <html> before paint. */
export function useLite() {
  const [lite, setLite] = useState(false)
  useEffect(() => setLite(document.documentElement.hasAttribute("data-lite")), [])
  return lite
}
