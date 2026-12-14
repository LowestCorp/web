"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { ChevronRight, Megaphone, TriangleAlert, Wrench, X } from "lucide-react"
import { useAnnouncements } from "@/lib/api/live"

const ICON = { incident: TriangleAlert, maintenance: Wrench, announcement: Megaphone, update: Megaphone }

/** Barra superior con el anuncio marcado como "banner" en /admin/outages. */
export function AnnouncementBar() {
  const { data } = useAnnouncements()
  const banner = data?.banner
  const [hidden, setHidden] = useState<string | null>(null)

  useEffect(() => {
    try {
      setHidden(localStorage.getItem("lowest_banner_hidden"))
    } catch {}
  }, [])

  const show = banner && hidden !== `${banner.id}:${banner.updatedAt}`
  const Icon = banner ? ICON[banner.kind] ?? Megaphone : Megaphone

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="relative z-[60] overflow-hidden border-b border-white/[0.06] bg-[#0d0b14]"
        >
          <div className="mx-auto flex max-w-6xl items-center gap-3 px-5 py-2 text-[13px]">
            <Icon className={banner.kind === "incident" ? "h-4 w-4 shrink-0 text-amber-300" : "h-4 w-4 shrink-0 text-brand-300"} />
            <p className="min-w-0 flex-1 truncate text-white/70">
              <span className="font-medium text-white">{banner.title}</span>
              <span className="hidden sm:inline"> · {banner.description}</span>
            </p>
            <Link
              href={banner.link || "/status"}
              className="hidden shrink-0 items-center gap-0.5 font-medium text-white/80 hover:text-white sm:inline-flex"
            >
              {banner.link ? "Learn more" : "View status"} <ChevronRight className="h-3.5 w-3.5" />
            </Link>
            <button
              aria-label="Dismiss"
              onClick={() => {
                const key = `${banner.id}:${banner.updatedAt}`
                setHidden(key)
                try {
                  localStorage.setItem("lowest_banner_hidden", key)
                } catch {}
              }}
              className="rounded p-1 text-white/40 hover:bg-white/5 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
