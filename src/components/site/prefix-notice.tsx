"use client"

import Link from "next/link"
import { useT } from "@/components/site/locale"
import { ChevronRight, TriangleAlert } from "lucide-react"

/**
 * Prefix-commands notice: home pill + warning on /commands. Texts: the "prefix.*" keys in src/lib/i18n.
 * To retire it, set this to false (or delete this file, its two usages and those keys).
 */
export const PREFIX_NOTICE_ENABLED = true

export function PrefixPill({ className = "" }: { className?: string }) {
  const t = useT()
  return (
    <Link
      href="/commands"
      className={`group inline-flex h-8 max-w-full items-center gap-2 rounded-full border border-white/10 bg-gradient-to-b from-white/[0.07] to-white/[0.03] pl-3 pr-1 text-[12px] font-medium tracking-tight text-zinc-200 shadow-lg transition hover:border-white/20 sm:text-[13px] ${className}`}
    >
      <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#F0B232] shadow-[0_0_0_3px_rgba(240,178,50,0.16)]" />
      <span className="truncate">{t("prefix.title")}</span>
      <span aria-hidden className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white/[0.06]">
        <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
      </span>
    </Link>
  )
}

export function PrefixWarning({ onSwitch }: { onSwitch: () => void }) {
  const t = useT()
  return (
    <section
      aria-label={t("prefix.label")}
      className="mb-6 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3.5 gap-y-3 rounded-[18px] border border-white/[0.07] bg-[#0f0e13] p-3.5 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:pr-4"
    >
      <span aria-hidden className="grid h-8 w-8 place-items-center self-start rounded-[10px] border border-[#F0B232]/10 bg-[#F0B232]/10 text-[#F0B232] sm:self-center">
        <TriangleAlert className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <p className="text-[15px] font-semibold leading-5 tracking-tight text-white">{t("prefix.title")}</p>
        <p className="mt-0.5 text-[13px] leading-[18px] text-zinc-400">{t("prefix.detail")}</p>
      </div>
      <button
        type="button"
        onClick={onSwitch}
        className="col-start-2 justify-self-start whitespace-nowrap rounded-[10px] bg-gradient-to-b from-brand-300/25 to-brand-600/25 px-4 py-2 text-[13px] font-semibold text-brand-100 shadow-[inset_0_1px_0_rgba(155,127,224,0.45),0_0_1px_1px_rgba(0,0,0,0.75)] transition hover:brightness-125 active:scale-[0.98] sm:col-start-3"
      >
        {t("prefix.action")}
      </button>
    </section>
  )
}
