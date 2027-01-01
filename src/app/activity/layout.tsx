import type React from "react"
import type { Metadata, Viewport } from "next"

export const metadata: Metadata = {
  title: "lowest · Music",
  robots: { index: false, follow: false },
}

// Lets env(safe-area-inset-*) work on phones.
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" }

export default function ActivityLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <style>{`html,body{height:100%;overflow:hidden!important;background:#09080d}`}</style>
      {children}
    </>
  )
}
