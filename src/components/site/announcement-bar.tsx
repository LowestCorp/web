"use client"

import { useEffect, useState } from "react"
import { useAnnouncements } from "@/lib/site/live"
import dynamic from "next/dynamic"

const BannerView = dynamic(() => import("./banner").then(m => m.BannerView), { ssr: false, loading: () => <div className="h-[60px] lg:h-16" /> })

export function AnnouncementBar() {
  const { data } = useAnnouncements()
  const banner = data?.banner
  const [hidden, setHidden] = useState<string | null | undefined>(undefined)

  useEffect(() => {
    try {
      setHidden(localStorage.getItem("lowest_banner_hidden"))
    } catch {
      setHidden(null)
    }
  }, [])

  if (!banner || hidden === undefined) return null
  const key = `${banner.id}:${banner.updatedAt}`

  return (
    <div className="ui-collapse relative z-[60]" data-open={hidden !== key ? "" : undefined}>
      <div>
        <BannerView
          banner={banner}
          onDismiss={() => {
            setHidden(key)
            try {
              localStorage.setItem("lowest_banner_hidden", key)
            } catch {}
          }}
        />
      </div>
    </div>
  )
}
