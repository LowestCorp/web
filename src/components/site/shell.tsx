"use client"

import { usePathname, useSelectedLayoutSegment } from "next/navigation"
import { AnimatePresence, motion } from "framer-motion"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { AnnouncementBar } from "./announcement-bar"
import { SiteBackground } from "./background"

/** Estructura común de todas las páginas: anuncio, header, contenido animado y footer. */
export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  // En Discord la Actividad se sirve reescrita en "/", asi que la URL no basta: manda el segmento renderizado.
  const segment = useSelectedLayoutSegment()
  if (segment === "activity") return <>{children}</>
  const dashboard = pathname === "/servers" || pathname === "/dashboard" || pathname.startsWith("/dashboard/") || pathname === "/transcripts"

  return (
    <>
      <SiteBackground home={pathname === "/"} />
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

