"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useCallback, useEffect, useRef, useState } from "react"
import { Activity, BookOpen, ChevronDown, CircleHelp, Gem, Headphones, History, LifeBuoy, LayoutTemplate, Menu, Terminal, X, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { nav } from "@/lib/site/config"
import { chromeMessages } from "@/lib/i18n/areas/chrome"
import { useMessages, useT } from "@/components/site/locale"
import { Logo, useSite } from "@/components/site/settings"
import { DiscordIcon } from "@/components/site/discord-icon"
import { PillButton } from "@/components/kit/button"

type Key = keyof typeof chromeMessages.en
type Item = { href: string; label: Key; text: Key; icon: LucideIcon }

const icons: Record<string, [LucideIcon, Key]> = {
  "/commands": [Terminal, "commands.text"],
  "/status": [Activity, "status.text"],
  "/builder": [LayoutTemplate, "builder.text"],
  "/faq": [CircleHelp, "faq.text"],
}

function useMore(): Item[] {
  const site = useSite()
  return [
    { href: "/music-bots", label: "musicBots", text: "musicBots.text", icon: Headphones },
    { href: "/changelog", label: "changelog", text: "changelog.text", icon: History },
    { href: "/donator", label: "donator", text: "donator.text", icon: Gem },
    { href: site.links.support, label: "support", text: "support.text", icon: LifeBuoy },
  ]
}

const isActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`)

function Anchor({ href, children, ...rest }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return href.startsWith("http") ? (
    <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>{children}</a>
  ) : (
    <Link href={href} {...rest}>{children}</Link>
  )
}

function DesktopNav() {
  const pathname = usePathname()
  const t = useT()
  const m = useMessages(chromeMessages)
  const more = useMore()
  const [open, setOpen] = useState(false)
  const list = useRef<HTMLDivElement>(null)
  const pill = useRef<HTMLSpanElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const moreActive = more.some(i => isActive(pathname, i.href))

  const glide = useCallback((el: HTMLElement | null) => {
    const p = pill.current
    if (!p) return
    if (!el) {
      p.style.opacity = "0"
      return
    }
    // Appear in place the first time, slide afterwards.
    if (p.style.opacity !== "1") p.style.transition = "opacity .18s"
    else p.style.transition = ""
    p.style.width = `${el.offsetWidth}px`
    p.style.transform = `translateX(${el.offsetLeft}px)`
    p.style.opacity = "1"
  }, [])

  const rest = useCallback(() => glide(list.current?.querySelector<HTMLElement>("[data-active]") ?? null), [glide])

  useEffect(() => {
    rest()
    document.fonts?.ready.then(rest)
  }, [rest, pathname, t])

  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    if (!open) return
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    const outside = (e: PointerEvent) => !(e.target as Element).closest("[data-more]") && setOpen(false)
    window.addEventListener("keydown", key)
    window.addEventListener("pointerdown", outside)
    return () => {
      window.removeEventListener("keydown", key)
      window.removeEventListener("pointerdown", outside)
    }
  }, [open])

  const hover = (value: boolean) => (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setOpen(value), value ? 60 : 180)
  }

  const linkClass = (active: boolean) =>
    cn("relative flex h-9 items-center gap-1 rounded-full px-3.5 text-[14px] font-medium transition-colors", active ? "text-white" : "text-white/60 hover:text-white")

  return (
    <nav className="hidden lg:block">
      <div ref={list} className="relative flex items-center gap-0.5" onPointerLeave={rest} onBlur={e => !e.currentTarget.contains(e.relatedTarget) && rest()}>
        <span ref={pill} aria-hidden className="ui-glide" />
        {nav.map(item => {
          const active = isActive(pathname, item.href)
          return (
            <Anchor
              key={item.href}
              href={item.href}
              data-active={active || undefined}
              aria-current={active ? "page" : undefined}
              onPointerEnter={e => glide(e.currentTarget)}
              onFocus={e => glide(e.currentTarget)}
              className={linkClass(active)}
            >
              {t(`nav.${item.label.toLowerCase()}`)}
            </Anchor>
          )
        })}
        <div data-more onPointerEnter={hover(true)} onPointerLeave={hover(false)} onBlur={e => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
          <button
            type="button"
            data-active={moreActive || undefined}
            aria-expanded={open}
            onPointerEnter={e => glide(e.currentTarget)}
            onFocus={e => glide(e.currentTarget)}
            // A mouse click right after hover-open must not close it again.
            onClick={e => setOpen(v => (e.detail && matchMedia("(hover: hover)").matches ? true : !v))}
            className={linkClass(moreActive)}
          >
            {m("more")}
            <ChevronDown className={cn("h-3.5 w-3.5 transition-transform duration-300", open && "rotate-180")} />
          </button>
          {/* Closed, this box must not be hoverable, or the menu opens before reaching "More". */}
          <div className={cn("absolute right-0 top-full w-[320px] pt-4", !open && "pointer-events-none")}>
            <div data-open={open || undefined} className="ui-popover ui-hairline rounded-[20px] bg-[#130f1e] p-1.5 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)]">
              {more.map(item => (
                <Anchor key={item.href} href={item.href} onClick={() => setOpen(false)} className="group flex items-center gap-3 rounded-2xl p-2.5 transition-colors hover:bg-white/[0.06]">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-500/15 text-brand-200 ring-1 ring-inset ring-brand-300/15">
                    <item.icon className="h-[18px] w-[18px]" />
                  </span>
                  <span className="min-w-0 leading-tight">
                    <span className="block text-[14px] font-semibold text-white">{m(item.label)}</span>
                    <span className="mt-1 block text-[12.5px] text-white/50">{m(item.text)}</span>
                  </span>
                </Anchor>
              ))}
            </div>
          </div>
        </div>
      </div>
    </nav>
  )
}

function Sheet({ onClose }: { onClose: () => void }) {
  const pathname = usePathname()
  const site = useSite()
  const t = useT()
  const m = useMessages(chromeMessages)
  const more = useMore()
  const ref = useRef<HTMLDialogElement>(null)

  const close = useCallback(() => {
    const d = ref.current
    if (!d || d.hasAttribute("data-closing")) return
    d.setAttribute("data-closing", "")
    setTimeout(onClose, 200)
  }, [onClose])

  useEffect(() => {
    const d = ref.current!
    if (!d.open) d.showModal()
    const overflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const wide = matchMedia("(min-width: 1024px)")
    const grow = () => wide.matches && onClose()
    wide.addEventListener("change", grow)
    return () => {
      document.body.style.overflow = overflow
      wide.removeEventListener("change", grow)
    }
  }, [onClose])

  const main: Item[] = nav.map(n => {
    const known = icons[n.href]
    return { href: n.href, label: n.label as Key, text: known?.[1] ?? "docs.text", icon: known?.[0] ?? BookOpen }
  })

  return (
    <dialog
      ref={ref}
      className="ui-sheet"
      aria-label={t("header.menu")}
      onCancel={e => {
        e.preventDefault()
        close()
      }}
      onClick={e => {
        if (e.target === e.currentTarget && e.clientY < e.currentTarget.getBoundingClientRect().top) close()
      }}
    >
      <div className="px-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-3">
        <span aria-hidden className="mx-auto block h-1 w-10 rounded-full bg-white/20" />
        <div className="mt-2 flex items-center justify-between">
          <p className="pl-1 font-display text-[17px] font-semibold">{t("header.menu")}</p>
          <button type="button" onClick={close} aria-label={t("header.closeMenu")} className="grid h-11 w-11 place-items-center rounded-full bg-white/[0.07]">
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav className="mt-2 grid grid-cols-2 gap-2">
          {[...main, ...more].map(item => {
            const active = isActive(pathname, item.href)
            const label = nav.some(n => n.href === item.href) ? t(`nav.${item.label.toLowerCase()}`) : m(item.label)
            return (
              <Anchor
                key={item.href}
                href={item.href}
                onClick={onClose}
                aria-current={active ? "page" : undefined}
                className={cn("flex items-center gap-2.5 rounded-2xl border p-3 text-[14px] font-medium leading-tight transition-colors active:bg-white/[0.08]", active ? "border-brand-300/35 bg-brand-500/20" : "border-white/[0.07] bg-white/[0.025]")}
              >
                <item.icon className="h-[18px] w-[18px] shrink-0 text-brand-300" />
                {label}
              </Anchor>
            )
          })}
        </nav>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <PillButton href={site.links.invite} className="col-span-2">{t("common.invite")}</PillButton>
          <PillButton variant="glass" href="/dashboard" onClick={onClose} className="col-span-2">
            <DiscordIcon className="h-[18px] w-[18px]" /> {t("common.dashboard")}
          </PillButton>
        </div>
      </div>
    </dialog>
  )
}

export function SiteHeader() {
  const pathname = usePathname()
  const site = useSite()
  const t = useT()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])

  const bar = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let frame = 0
    // The bar fades with the distance from the top: gone after FADE_END px, back as you return.
    const FADE_START = 40, FADE_END = 320
    const paint = () => {
      frame = 0
      const y = window.scrollY
      setScrolled(y > 8)
      const visible = Math.max(0, Math.min(1, 1 - (y - FADE_START) / (FADE_END - FADE_START)))
      const el = bar.current
      if (el) {
        el.style.opacity = String(visible)
        el.style.transform = `translateY(${(visible - 1) * 12}px)`
      }
      document.documentElement.toggleAttribute("data-nav-hidden", visible === 0)
    }
    const onScroll = () => { frame ||= requestAnimationFrame(paint) }
    paint()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      window.removeEventListener("scroll", onScroll)
      cancelAnimationFrame(frame)
      document.documentElement.removeAttribute("data-nav-hidden")
    }
  }, [pathname])

  useEffect(() => setOpen(false), [pathname])

  return (
    <header className="ui-header" data-scrolled={scrolled || undefined}>
      <div ref={bar} className="ui-header-bar mx-auto max-w-[1100px] px-3 pt-2">
        <div className="relative flex h-14 items-center justify-between gap-3 pl-4 pr-2">
          <span aria-hidden className="ui-header-glass ui-glass" />
          <Link href="/" className="group relative flex shrink-0 items-center gap-2.5">
            <Logo size={30} className="transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105" />
            <span className="font-display text-[19px] font-semibold tracking-tight">{site.name}</span>
          </Link>

          <DesktopNav />

          <div className="relative flex shrink-0 items-center gap-2">
            <PillButton variant="glass" size="sm" href="/dashboard" className="max-lg:!hidden">
              <DiscordIcon className="h-4 w-4" /> {t("common.dashboard")}
            </PillButton>
            <PillButton size="sm" href={site.links.invite}>{t("common.invite")}</PillButton>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="grid h-10 w-10 place-items-center rounded-full bg-white/[0.08] transition-transform active:scale-95 lg:hidden"
              aria-label={t("header.openMenu")}
              aria-haspopup="dialog"
              aria-expanded={open}
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
      {open && <Sheet onClose={close} />}
    </header>
  )
}
