"use client"

import { usePathname, useSelectedLayoutSegment } from "next/navigation"
import { AnimatePresence, motion } from "framer-motion"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { AnnouncementBar } from "./announcement-bar"
import { Starfield } from "./starfield"

/** Estructura común de todas las páginas: anuncio, header, contenido animado y footer. */
export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  // En Discord la Actividad se sirve reescrita en "/", asi que la URL no basta: manda el segmento renderizado.
  const segment = useSelectedLayoutSegment()
  if (segment === "activity") return <>{children}</>
  const dashboard = pathname === "/servers" || pathname === "/dashboard" || pathname.startsWith("/dashboard/")

  return (
    <>
      <Starfield />
      <div className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(ellipse_60%_50%_at_50%_-10%,rgba(124,92,191,0.22),transparent)]" />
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

