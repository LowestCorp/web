"use client"

import { Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { useMessages } from "@/components/site/locale"
import { linkedMessages } from "@/lib/i18n/areas/linked"

function Status() {
  const params = useSearchParams()
  const t = useMessages(linkedMessages)
  const status = params.get("status")
  const key = params.has("error") ? "linked.error" : status === "ok" ? "linked.ok" : status === "none" ? "linked.none" : "linked.start"
  const button = "mt-7 inline-block rounded-xl bg-white px-6 py-2.5 text-[14px] font-medium text-black transition hover:bg-white/90"

  return (
    <div className="mx-auto max-w-[640px] px-5 pb-10 pt-14 text-center">
      <h1 className="font-display text-[34px] font-semibold tracking-tight">{t("linked.title")}</h1>
      <p className="mt-3 text-[14.5px] leading-relaxed text-white/70">{t(key)}</p>
      {key !== "linked.ok" && <a href="/auth/linked" className={button}>{t("linked.connect")}</a>}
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
