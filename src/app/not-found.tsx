"use client"

import { useT } from "@/components/site/locale"
import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { PillButton } from "@/components/kit"

export default function NotFound() {
  const router = useRouter()
  const t = useT()

  useEffect(() => {
    document.body.dataset.notFound = "1"
    document.title = `${t("notFound.title")} - lowest`
    return () => {
      delete document.body.dataset.notFound
    }
  }, [t])

  return (
    <div className="grid min-h-[calc(100svh-180px)] place-items-center overflow-hidden px-5">
      <div className="ui-rise flex flex-col items-center text-center">
        <h1 className="ui-accent font-display text-[clamp(120px,30vw,260px)] font-semibold leading-none tracking-[-0.06em]">404</h1>
        {/* Horizon under the number */}
        <span aria-hidden className="relative block h-10 w-[min(720px,140vw)] overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_30%,#000_70%,transparent)]">
          <span className="absolute inset-x-0 top-0 h-40 rounded-[50%] border-t border-brand-200/70 bg-gradient-to-b from-brand-900/60 to-transparent to-30% shadow-[0_-10px_40px_-6px_rgba(155,127,224,0.55)]" />
        </span>
        <p className="mt-2 text-lg text-white/60">{t("notFound.title")}</p>
        <PillButton variant="glass" className="mt-8" onClick={() => (window.history.length > 1 ? router.back() : router.push("/"))}>
          <ArrowLeft className="h-4 w-4" /> {t("notFound.back")}
        </PillButton>
      </div>
    </div>
  )
}
