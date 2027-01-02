"use client"

import { Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { AlertTriangle, Check, Link2 } from "lucide-react"
import { Medallion, SpotCard, pill } from "@/components/kit"
import { DiscordIcon } from "@/components/site/discord-icon"
import { useMessages } from "@/components/site/locale"
import { linkedMessages } from "@/lib/i18n/areas/linked"

function Status() {
  const params = useSearchParams()
  const t = useMessages(linkedMessages)
  const status = params.get("status")
  const key = params.has("error") ? "linked.error" : status === "ok" ? "linked.ok" : status === "none" ? "linked.none" : "linked.start"
  const Icon = key === "linked.ok" ? Check : key === "linked.start" ? Link2 : AlertTriangle

  return (
    <div className="mx-auto max-w-[520px] px-5 pb-20 pt-12 md:pt-20">
      <SpotCard className="ui-rise flex flex-col items-center px-7 py-11 text-center">
        <Medallion><Icon className="h-7 w-7" /></Medallion>
        <h1 className="ui-title mt-6 text-balance font-display text-[28px] font-semibold tracking-tight">{t("linked.title")}</h1>
        <p role="status" className="mt-3 text-[14.5px] leading-relaxed text-white/65">{t(key)}</p>
        {/* Plain anchor: a route handler must not be prefetched. */}
        {key !== "linked.ok" && (
          <a href="/auth/linked" className={pill("primary", "md", "mt-8")}>
            <DiscordIcon className="h-4 w-4" /> {t("linked.connect")}
          </a>
        )}
      </SpotCard>
    </div>
  )
}

export default function LinkedPage() {
  return (
    <Suspense>
      <Status />
    </Suspense>
  )
}
