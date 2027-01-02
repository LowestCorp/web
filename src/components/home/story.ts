"use client"

import { useEffect, useState, type RefObject } from "react"
import { useActive } from "@/components/kit/lite"

/** Loops 0..length-1 while on screen. */
export function useStory(ref: RefObject<Element | null>, length: number, ms: number) {
  const active = useActive(ref)
  const [step, setStep] = useState(0)

  useEffect(() => {
    if (!active) return
    const id = setInterval(() => setStep(s => (s + 1) % length), ms)
    return () => clearInterval(id)
  }, [active, length, ms])

  return step
}
