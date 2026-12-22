"use client"

import { useT } from "@/components/site/locale"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { LanguageSelect } from "@/components/site/locale"
import { createPortal } from "react-dom"
import { Menu, X } from "lucide-react"

/** Logo de Discord (el botón del dashboard inicia sesión con Discord). */
function DiscordIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M20.32 4.37a19.8 19.8 0 0 0-4.89-1.52.07.07 0 0 0-.08.04c-.21.38-.44.87-.61 1.25a18.27 18.27 0 0 0-5.49 0 12.6 12.6 0 0 0-.62-1.25.08.08 0 0 0-.08-.04 19.74 19.74 0 0 0-4.88 1.52.07.07 0 0 0-.03.03C.53 9.05-.32 13.58.1 18.06a.08.08 0 0 0 .03.06 19.9 19.9 0 0 0 5.99 3.03.08.08 0 0 0 .08-.03c.46-.63.87-1.29 1.23-1.99a.08.08 0 0 0-.04-.1 13.1 13.1 0 0 1-1.87-.89.08.08 0 0 1-.01-.13l.37-.29a.07.07 0 0 1 .08-.01c3.93 1.79 8.18 1.79 12.06 0a.07.07 0 0 1 .08.01l.37.29a.08.08 0 0 1-.01.13c-.6.35-1.22.65-1.87.89a.08.08 0 0 0-.04.11c.36.7.78 1.36 1.23 1.99a.08.08 0 0 0 .08.03 19.84 19.84 0 0 0 6-3.03.08.08 0 0 0 .03-.06c.5-5.18-.84-9.67-3.55-13.66a.06.06 0 0 0-.03-.03zM8.02 15.33c-1.18 0-2.16-1.08-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.96 2.42-2.16 2.42zm7.97 0c-1.18 0-2.15-1.08-2.15-2.42 0-1.33.95-2.42 2.15-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.95 2.42-2.16 2.42z" />
    </svg>
  )
}
import { AnimatePresence, motion } from "framer-motion"
import { cn } from "@/lib/utils"
import { nav as headerNav } from "@/lib/site"
import { Logo, useSite } from "@/components/site/settings"

export function SiteHeader() {
  const pathname = usePathname()
  const site = useSite()
  const t = useT()
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    if (!open) return
    const overflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    window.addEventListener("keydown", close)
    return () => {
      document.body.style.overflow = overflow
      window.removeEventListener("keydown", close)
    }
  }, [open])

  return (
    <header className="relative z-50 w-full">
      <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-5 md:grid md:grid-cols-[1fr_auto_1fr]">
        <Link href="/" className="group flex items-center gap-2.5 justify-self-start">
          <Logo size={36} className="transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105" />
          <span className="sr-only">{site.name}</span>
        </Link>

        <nav className="hidden items-center gap-0.5 rounded-full border border-white/[0.07] bg-white/[0.03] p-1 backdrop-blur md:flex">
          {headerNav.map(item => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`)
            // Docs vive en Mintlify (docs.lowest.pro): enlace normal.
            const external = item.href.startsWith("http")
            const Item = external ? "a" : Link
            return (
              <Item
                key={item.href}
                href={item.href}
                {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className={cn(
                  "relative rounded-full px-3.5 py-1.5 text-[13.5px] transition-colors",
                  active ? "text-white" : "text-white/55 hover:text-white",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-full bg-white/[0.09]"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                <span className="relative">{t(`nav.${item.label.toLowerCase()}`)}</span>
              </Item>
            )
          })}
        </nav>

        <div className="flex items-center gap-2 justify-self-end">
          <Link
            href="/dashboard"
            className="hidden items-center gap-2 rounded-full bg-[#3b3a87] px-5 py-2.5 text-[14px] font-medium text-white/90 transition hover:bg-[#4644a3] hover:text-white md:inline-flex"
          >
            <DiscordIcon className="h-[18px] w-[18px]" /> {t("common.dashboard")}
          </Link>
          <button
            onClick={() => setOpen(v => !v)}
            className="grid h-11 w-11 place-items-center rounded-full bg-white/[0.08] text-white transition active:scale-95 md:hidden"
            aria-label={t("header.openMenu")}
            aria-expanded={open}
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Menú móvil a pantalla completa, como el de bleed. */}
      {mounted && createPortal(<AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[200] flex flex-col bg-[#07060b]/97 px-6 pb-6 pt-5 backdrop-blur-xl md:hidden"
            role="dialog"
            aria-modal="true"
            aria-label={t("header.menu")}
          >
            <div className="flex h-[52px] items-center justify-between">
              <Link href="/" onClick={() => setOpen(false)} aria-label={site.name}>
                <Logo size={36} />
              </Link>
              <motion.button
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                onClick={() => setOpen(false)}
                className="grid h-11 w-11 place-items-center rounded-full bg-white/[0.08] text-white"
                aria-label={t("header.closeMenu")}
              >
                <X className="h-5 w-5" />
              </motion.button>
            </div>

            <nav className="mt-6 flex flex-col">
              {headerNav.map((item, i) => {
                const external = item.href.startsWith("http")
                const Item = external ? "a" : Link
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`)
                return (
                  <motion.div
                    key={item.href}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.04 + i * 0.045, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Item
                      href={item.href}
                      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      onClick={() => setOpen(false)}
                      className={cn("block py-1.5 font-display text-[26px] font-semibold tracking-tight transition-colors", active ? "text-white" : "text-white/55 active:text-white")}
                    >
                      {t(`nav.${item.label.toLowerCase()}`)}
                    </Item>
                  </motion.div>
                )
              })}
            </nav>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="mt-auto grid grid-cols-2 gap-2.5"
            >
              <a href={site.links.invite} target="_blank" rel="noreferrer" className="rounded-full bg-white py-3 text-center text-sm font-medium text-black">
                {t("common.invite")}
              </a>
              <a href={site.links.support} target="_blank" rel="noreferrer" className="rounded-full bg-white/[0.08] py-3 text-center text-sm font-medium text-white">
                {t("common.support")}
              </a>
              <LanguageSelect className="col-span-2 justify-self-center" />
              <Link href="/dashboard" onClick={() => setOpen(false)} className="col-span-2 flex items-center justify-center gap-2 rounded-full bg-[#3b3a87] py-3 text-sm font-medium text-white">
                <DiscordIcon className="h-[18px] w-[18px]" /> {t("common.dashboard")}
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>, document.body)}
    </header>
  )
}
