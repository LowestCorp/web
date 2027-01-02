"use client"

import { Scene } from "@/components/kit/scene"
import { SkyLayers } from "./ambient"

/** Living night sky behind public pages; the dashboard keeps a quiet fixed glow. */
export function SiteBackground({ quiet }: { quiet?: boolean }) {
  if (quiet)
    return (
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-gradient-to-b from-[#110d1c] via-[#0a0810] to-[#07060b]">
        <span className="bg-glow ui-loop bg-glow-top" />
        <span className="bg-glow ui-loop bg-glow-corner" />
      </div>
    )
  return (
    <Scene aria-hidden className="amb amb-page">
      <SkyLayers />
    </Scene>
  )
}
