"use client"

import { cn } from "@/lib/utils"
import { Scene } from "@/components/kit/scene"

/** Night sky at the top of public pages; the dashboard keeps a quiet fixed glow. */
export function SiteBackground({ home, quiet }: { home: boolean; quiet?: boolean }) {
  if (quiet)
    return (
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-gradient-to-b from-[#110d1c] via-[#0a0810] to-[#07060b]">
        <span className="bg-glow ui-loop bg-glow-top" />
        <span className="bg-glow ui-loop bg-glow-corner" />
      </div>
    )
  return (
    <Scene key={home ? "home" : "page"} aria-hidden className={cn("ui-sky", !home && "ui-sky-short")}>
      <span className="ui-sky-glow ui-sky-glow-a ui-loop" />
      <span className="ui-sky-glow ui-sky-glow-b ui-loop" />
      <span className="ui-sky-stars" />
    </Scene>
  )
}
