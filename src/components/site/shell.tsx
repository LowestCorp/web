"use client"

import { usePathname, useSelectedLayoutSegment } from "next/navigation"
import { SiteHeader } from "@/components/site/header"
import { SiteFooter } from "@/components/site/footer"
import { Spotlight } from "@/components/kit/spotlight"
import { AnnouncementBar } from "./announcement-bar"
import { SiteBackground } from "./background"

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  // The Activity and dash.lowest.pro are rewritten, so check the segment, not the URL.
  const segment = useSelectedLayoutSegment()
  if (segment === "activity") return <>{children}</>
  const dashboard = segment === "servers" || segment === "dashboard" || segment === "transcripts"

  return (
    <>
      <SiteBackground home={segment === null || segment === "api-home"} quiet={dashboard} />
      {!dashboard && <AnnouncementBar />}
      {!dashboard && <SiteHeader />}
      <main key={pathname} className="relative min-h-[70vh]">
        {children}
      </main>
      {!dashboard && <SiteFooter />}
      <Spotlight />
    </>
  )
}
