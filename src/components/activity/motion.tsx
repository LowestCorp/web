"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { play } from "@/lib/activity/sounds"

export interface Origin { x: number; y: number; w: number; h: number }

export const originOf = (el: Element): Origin => {
  const r = el.getBoundingClientRect()
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }
}

const OPEN_MS = 330
const CLOSE_MS = 400

/**
 * A window that grows out of the tapped tile or dock icon and is sucked back into it.
 * The collapse narrows the bottom first (perspective funnel), so only transform and opacity move.
 * `open` false keeps the children mounted but hidden, so nothing flashes blank on return.
 */
export function Warp({ open, origin, children, onClosed, className = "" }: {
  open: boolean; origin: Origin | null; children: React.ReactNode; onClosed?: () => void; className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(open)
  const first = useRef(true)
  // Applied once the window is at rest: toggling it restyles everything inside.
  const [inert, setInert] = useState(!open)
  useEffect(() => {
    const timer = setTimeout(() => setInert(!open), 450)
    return () => clearTimeout(timer)
  }, [open])

  useLayoutEffect(() => { if (open) setVisible(true) }, [open])

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    // The window that is already open at launch does not animate.
    if (first.current) { first.current = false; if (open) return }
    if (open && !visible) return
    if (!open && !visible) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const box = el.parentElement!.getBoundingClientRect()
    const o = origin ?? { x: box.left + box.width / 2, y: box.bottom - 40, w: 60, h: 60 }
    const dx = o.x - (box.left + box.width / 2)
    const dy = o.y - (box.top + box.height / 2)
    const sx = o.w / box.width, sy = o.h / box.height
    const small = `translate3d(${dx}px, ${dy}px, 0) perspective(900px) rotateX(0deg) scale(${sx}, ${sy})`
    const full = "translate3d(0px, 0px, 0) perspective(900px) rotateX(0deg) scale(1, 1)"
    play(open ? "open" : "close")
    if (reduced || !el.animate) {
      if (!open) { setVisible(false); onClosed?.() }
      return
    }
    const frames: Keyframe[] = open
      ? [{ transform: small, opacity: 0 }, { opacity: 1, offset: 0.55 }, { transform: full, opacity: 1 }]
      : [
        { transform: full, opacity: 1 },
        { transform: `translate3d(${dx * 0.18}px, ${dy * 0.16}px, 0) perspective(900px) rotateX(-38deg) scale(0.82, 0.94)`, opacity: 1, offset: 0.34 },
        { transform: `translate3d(${dx * 0.62}px, ${dy * 0.6}px, 0) perspective(900px) rotateX(-44deg) scale(0.42, 0.52)`, opacity: 1, offset: 0.68 },
        { transform: small, opacity: 0 },
      ]
    const animation = el.animate(frames, { duration: open ? OPEN_MS : CLOSE_MS, easing: open ? "cubic-bezier(.22,.8,.24,1)" : "cubic-bezier(.45,.05,.55,.95)", fill: "both" })
    animation.onfinish = () => {
      if (!open) { setVisible(false); onClosed?.() }
      else animation.cancel()
    }
    return () => animation.cancel()
    // Only a change of `open` starts a transition.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, visible])

  return (
    <div ref={ref} aria-hidden={!open} inert={inert} data-paused={!open || undefined}
      className={`absolute inset-0 overflow-hidden ${className}`}
      style={{ opacity: visible ? 1 : 0.001, zIndex: visible ? 2 : 0, pointerEvents: open ? "auto" : "none", willChange: "transform, opacity", transformOrigin: "50% 50%" }}>
      {children}
    </div>
  )
}

/** A short message that leaves by itself. */
export function useToast(ms = 2200) {
  const [text, setText] = useState<string | null>(null)
  useEffect(() => {
    if (!text) return
    const timer = setTimeout(() => setText(null), ms)
    return () => clearTimeout(timer)
  }, [text, ms])
  return [text, setText] as const
}
