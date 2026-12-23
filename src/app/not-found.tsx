"use client"

import { useT } from "@/components/site/locale"
import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { ArrowLeft } from "lucide-react"

/** 404 como el de bleed: número grande, "Page not found" y volver atrás (sin footer). */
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
    <div className="grid min-h-[calc(100vh-180px)] place-items-center px-5">
      <motion.div
        initial={{ opacity: 0, y: 12, filter: "blur(8px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col items-center text-center"
      >
        <h1 className="font-display text-[84px] font-semibold leading-none tracking-tight">404</h1>
        <p className="mt-3 text-lg text-white/55">{t("notFound.title")}</p>
        <button
          onClick={() => (window.history.length > 1 ? router.back() : router.push("/"))}
          className="group mt-9 inline-flex items-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.04] px-4 py-2.5 text-[15px] transition hover:bg-white/[0.08]"
        >
          <ArrowLeft className="h-4 w-4 text-white/50 transition group-hover:-translate-x-0.5" /> {t("notFound.back")}
        </button>
      </motion.div>
    </div>
  )
}
