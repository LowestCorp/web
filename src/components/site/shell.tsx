"use client"

import { usePathname, useSelectedLayoutSegment } from "next/navigation"
import { AnimatePresence, motion } from "framer-motion"
import { SiteHeader } from "@/components/site/header"
import { SiteFooter } from "@/components/site/footer"
import { AnnouncementBar } from "./announcement-bar"
import { SiteBackground } from "./background"

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  // The Activity and dash.lowest.pro are rewritten, so check the segment, not the URL.
  const segment = useSelectedLayoutSegment()
  if (segment === "activity") return <>{children}</>
  const dashboard = segment === "servers" || segment === "dashboard" || pathname === "/transcripts"

  return (
    <>
      <SiteBackground home={segment === null || segment === "api-home"} />
      {!dashboard && <AnnouncementBar />}
      {!dashboard && <SiteHeader />}
      <AnimatePresence mode="wait">
        <motion.main
          key={pathname}
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="relative min-h-[70vh]"
        >
          {children}
        </motion.main>
      </AnimatePresence>
      {!dashboard && <SiteFooter />}
    </>
  )
}

