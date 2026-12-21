import type React from "react"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "lowest · Music",
  robots: { index: false, follow: false },
}

export default function ActivityLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <style>{`html,body{height:100%;overflow:hidden!important;background:#09080d}`}</style>
      {children}
    </>
  )
}
