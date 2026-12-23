"use client"

import Link from "next/link"
import { type ReactNode } from "react"
import { ChevronRight, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { useT } from "@/components/site/locale"
import { BANNER_TEXT_MAX, daysLeft, highlightParts, normalizeTheme, safeLink } from "@/lib/banner"
import type { Announcement } from "@/lib/api/live"
import { Edge, Ornament, Particles } from "./banner-art"
import "./banner.css"

/** The bar never shows the full announcement (`description`): only the title and the short `bannerText`. */
export type BannerContent = Pick<Announcement, "title" | "link" | "theme" | "highlight" | "deadline" | "buttonText" | "bannerText">

const shine = "bg-gradient-to-b from-white via-brand-100 to-brand-300 bg-clip-text text-transparent"

function Text({ text, highlight }: { text: string; highlight?: string | null }) {
  return (
    <>
      {highlightParts(text, highlight).map((p, i) =>
        p.on ? (
          <span key={i} className={cn("font-semibold", shine)}>{p.text}</span>
        ) : (
          <span key={i}>{p.text}</span>
        ),
      )}
    </>
  )
}

function SmartLink({ href, className, children }: { href: string; className: string; children: ReactNode }) {
  return href.startsWith("/") ? (
    <Link href={href} className={className}>{children}</Link>
  ) : (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>{children}</a>
  )
}

export function BannerView({ banner, onDismiss, preview }: { banner: BannerContent; onDismiss?: () => void; preview?: boolean }) {
  const t = useT()
  const theme = normalizeTheme(banner.theme)
  const link = safeLink(banner.link)
  const days = daysLeft(banner.deadline)
  const label = banner.buttonText?.trim() || t("banner.more")
  const text = banner.bannerText?.trim().slice(0, BANNER_TEXT_MAX) || ""

  const mobile = (
    <>
      <span className="grid min-w-0 tracking-tight">
        <span className="truncate text-[14px] font-bold leading-[19px]">
          <span className={shine}>{banner.title}</span>
        </span>
        {text && (
          <span className="truncate text-[13px] font-medium leading-[18px] text-zinc-400">
            <Text text={text} highlight={banner.highlight} />
          </span>
        )}
      </span>
      {link && <ChevronRight aria-hidden strokeWidth={2.5} className="h-4 w-4 shrink-0 text-brand-200" />}
    </>
  )

  return (
    <section
      aria-label={banner.title}
      className={cn("banner relative isolate h-[60px] overflow-hidden px-6 lg:h-16 lg:px-5", `banner-${theme}`)}
      // In the admin preview links are shown but must not navigate away from the form.
      onClickCapture={preview ? e => e.preventDefault() : undefined}
    >
      <Particles theme={theme} />
      <Edge theme={theme} />
      <div className="relative mx-auto flex h-[calc(100%-6px)] max-w-6xl items-center gap-3 lg:gap-4">
        <span className="relative w-[22px] shrink-0 self-stretch lg:w-6">
          <Ornament theme={theme} />
        </span>

        {link ? (
          <SmartLink href={link} className="flex min-w-0 flex-1 items-center gap-2 lg:hidden">{mobile}</SmartLink>
        ) : (
          <div className="flex min-w-0 flex-1 items-center gap-2 lg:hidden">{mobile}</div>
        )}

        <p className="hidden min-w-0 items-center gap-3 text-[15px] leading-5 tracking-tight lg:flex">
          <span className={cn("max-w-[360px] shrink-0 truncate font-bold", shine)}>{banner.title}</span>
          {text && (
            <>
              <span aria-hidden className="h-3.5 w-px shrink-0 bg-brand-100/25" />
              <span className="truncate font-medium text-zinc-400">
                <Text text={text} highlight={banner.highlight} />
              </span>
            </>
          )}
        </p>
        <span className="hidden flex-1 lg:block" />

        {days !== null && (
          <span className="hidden shrink-0 items-center gap-1.5 whitespace-nowrap text-[13px] font-semibold tabular-nums tracking-tight text-[#F3D9A6] lg:inline-flex">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#F3C77B] shadow-[0_0_0_3px_rgba(243,199,123,0.16)]" />
            {t(days === 1 ? "banner.day" : "banner.days", { count: days })}
          </span>
        )}
        {link && (
          <SmartLink
            href={link}
            className="group hidden h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-gradient-to-b from-[#faf8ff] to-[#c9bcf5] pl-3.5 pr-2.5 text-[13px] font-semibold tracking-tight text-[#140f1f] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),inset_0_-1px_0_rgba(70,50,120,0.3),0_1px_2px_rgba(0,0,0,0.45),0_6px_16px_-6px_rgba(167,139,250,0.65)] transition hover:brightness-105 active:scale-[0.97] lg:inline-flex"
          >
            <span className="-translate-y-px">{label}</span>
            <ChevronRight aria-hidden strokeWidth={2.75} className="h-3.5 w-3.5 text-[#44307a] transition-transform group-hover:translate-x-0.5" />
          </SmartLink>
        )}
        <button
          type="button"
          aria-label={t("banner.dismiss")}
          onClick={onDismiss}
          className="-mr-2 ml-auto grid h-8 w-8 shrink-0 place-items-center rounded-full text-zinc-300 transition hover:bg-white/[0.08] hover:text-white lg:ml-0"
        >
          <X className="h-3.5 w-3.5" strokeWidth={2.25} />
        </button>
      </div>
    </section>
  )
}
