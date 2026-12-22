"use client"

import Link from "next/link"
import { type CSSProperties, type ReactNode } from "react"
import { ChevronRight, Gift, Megaphone, Moon, TriangleAlert, Wrench, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { useT } from "@/components/site/locale"
import { type BannerTheme, daysLeft, highlightParts, safeLink } from "@/lib/banner"
import type { Announcement } from "@/lib/api/live"
import "./banner.css"

export type BannerContent = Pick<Announcement, "title" | "description" | "kind" | "link" | "theme" | "highlight" | "deadline" | "buttonText">

const ICON = { incident: TriangleAlert, maintenance: Wrench, announcement: Megaphone, update: Megaphone }

/** Ornament hanging from the top edge, drawn with CSS/SVG. */
function Ornament({ theme, kind }: { theme: BannerTheme; kind: Announcement["kind"] }) {
  const Icon = theme === "stars" ? Moon : theme === "party" ? Gift : ICON[kind] ?? Megaphone
  return (
    <span aria-hidden className="banner-swing relative flex h-full w-6 shrink-0 flex-col items-center">
      <span className="h-[14px] w-px bg-gradient-to-b from-white/5 via-white/40 to-brand-200/70 lg:h-4" />
      <span className="h-1 w-2 rounded-t-sm bg-brand-200/80" />
      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[radial-gradient(circle_at_32%_28%,#e4dbfb,#9b7fe0_38%,#4b3488_100%)] text-white shadow-[0_0_14px_-2px_rgba(155,127,224,0.8)]">
        {theme === "snow" ? (
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <path d="M12 4v16M5 8l14 8M19 8 5 16" />
          </svg>
        ) : (
          <Icon className={cn("h-3 w-3", kind === "incident" && theme === "default" && "text-amber-100")} />
        )}
      </span>
    </span>
  )
}

/** Falling flakes, sparkles or confetti. Positions are derived from the index so renders stay stable. */
function Particles({ theme }: { theme: BannerTheme }) {
  if (theme === "default") return null
  return (
    <span aria-hidden className={cn("banner-particles pointer-events-none absolute inset-0 overflow-hidden", `banner-particles-${theme}`)}>
      {Array.from({ length: 18 }, (_, i) => {
        const size = 2 + ((i * 7) % 4)
        const duration = 5 + ((i * 13) % 7)
        return (
          <i
            key={i}
            style={{
              left: `${(i * 61 + 7) % 100}%`,
              width: size,
              height: size,
              animationDuration: `${duration}s`,
              animationDelay: `-${(i * 1.7) % duration}s`,
              "--drift": `${((i % 5) - 2) * 9}px`,
            } as CSSProperties}
          />
        )
      })}
    </span>
  )
}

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
  const theme: BannerTheme = banner.theme ?? "default"
  const link = safeLink(banner.link)
  const days = daysLeft(banner.deadline)
  const label = banner.buttonText?.trim() || t("banner.more")

  const mobile = (
    <>
      <span className="grid min-w-0 flex-1 tracking-tight">
        <span className="truncate text-[14px] font-bold leading-[19px]">
          <span className={shine}>{banner.title}</span>
          {days !== null && <span className="ml-2 text-[11px] font-semibold text-[#F3D9A6]">{t("banner.short", { count: days })}</span>}
        </span>
        <span className="truncate text-[13px] font-medium leading-[18px] text-zinc-400">
          <Text text={banner.description} highlight={banner.highlight} />
        </span>
      </span>
      {link && <ChevronRight aria-hidden className="h-4 w-4 shrink-0 text-brand-200" />}
    </>
  )

  return (
    <section
      aria-label={banner.title}
      className={cn("banner relative isolate h-[60px] overflow-hidden px-5 lg:h-16", `banner-${theme}`)}
      // In the admin preview links are shown but must not navigate away from the form.
      onClickCapture={preview ? e => e.preventDefault() : undefined}
    >
      <Particles theme={theme} />
      <span aria-hidden className="banner-edge pointer-events-none absolute inset-x-0 bottom-0 h-3" />
      <div className="relative mx-auto flex h-[calc(100%-6px)] max-w-6xl items-center gap-3 lg:gap-4">
        <Ornament theme={theme} kind={banner.kind} />

        {link ? (
          <SmartLink href={link} className="flex min-w-0 flex-1 items-center gap-2 lg:hidden">{mobile}</SmartLink>
        ) : (
          <div className="flex min-w-0 flex-1 items-center gap-2 lg:hidden">{mobile}</div>
        )}

        <p className="hidden min-w-0 items-center gap-3 text-[15px] tracking-tight lg:flex">
          <span className={cn("max-w-[320px] shrink-0 truncate font-bold", shine)}>{banner.title}</span>
          <span aria-hidden className="h-3.5 w-px shrink-0 bg-brand-100/25" />
          <span className="truncate font-medium text-zinc-400">
            <Text text={banner.description} highlight={banner.highlight} />
          </span>
        </p>
        <span className="hidden flex-1 lg:block" />

        {days !== null && (
          <span className="hidden shrink-0 items-center gap-2 text-[13px] font-semibold tabular-nums text-[#F3D9A6] lg:inline-flex">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#F3C77B] shadow-[0_0_0_3px_rgba(243,199,123,0.16)]" />
            {t(days === 1 ? "banner.day" : "banner.days", { count: days })}
          </span>
        )}
        {link && (
          <SmartLink
            href={link}
            className="group hidden h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-gradient-to-b from-[#faf8ff] to-[#c4b5fd] pl-3.5 pr-2.5 text-[13px] font-semibold tracking-tight text-[#171022] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_6px_16px_-6px_rgba(155,127,224,0.7)] transition hover:brightness-105 active:scale-[0.97] lg:inline-flex"
          >
            {label}
            <ChevronRight aria-hidden className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </SmartLink>
        )}
        <button
          type="button"
          aria-label={t("banner.dismiss")}
          onClick={onDismiss}
          className="-mr-2 grid h-8 w-8 shrink-0 place-items-center rounded-full text-zinc-300 transition hover:bg-white/[0.08] hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </section>
  )
}
