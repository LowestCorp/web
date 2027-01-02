"use client"

import { useEffect, useRef } from "react"
import { startSky } from "./night-sky-engine"

/** One canvas for the whole night: aurora, stars, constellations and shooting stars. */
export function NightSky() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => startSky(ref.current!), [])
  return <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" />
}
