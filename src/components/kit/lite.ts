"use client"

import { useEffect, useState, type RefObject } from "react"

/** True when the element is on screen and the tab is visible. */
export function useActive(ref: RefObject<Element | null>) {
  const [active, setActive] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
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
