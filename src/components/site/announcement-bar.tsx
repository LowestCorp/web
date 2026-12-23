"use client"

import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { useAnnouncements } from "@/lib/api/live"
import dynamic from "next/dynamic"

// The bar only shows once the API answers, so its drawing code is not part of the first load.
const BannerView = dynamic(() => import("./banner").then(m => m.BannerView), { ssr: false, loading: () => <div className="h-[60px] lg:h-16" /> })

/** Barra superior con el anuncio marcado como "banner" en /admin. */
export function AnnouncementBar() {
  const { data } = useAnnouncements()
  const banner = data?.banner
  const [hidden, setHidden] = useState<string | null>(null)

  useEffect(() => {
    try {
      setHidden(localStorage.getItem("lowest_banner_hidden"))
    } catch {}
  }, [])

  const key = banner ? `${banner.id}:${banner.updatedAt}` : ""

  return (
    <AnimatePresence>
      {banner && hidden !== key && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="relative z-[60] overflow-hidden"
        >
          <BannerView
            banner={banner}
            onDismiss={() => {
              setHidden(key)
              try {
                localStorage.setItem("lowest_banner_hidden", key)
              } catch {}
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
