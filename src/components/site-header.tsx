"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import { LayoutDashboard, Menu, X } from "lucide-react"
import { AnimatePresence, motion } from "framer-motion"
import { cn } from "@/lib/utils"
import { nav as headerNav } from "@/lib/site"
import { Logo, useSite } from "@/components/site/settings"

export function SiteHeader() {
  const pathname = usePathname()
  const site = useSite()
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
            const Item = item.href.startsWith("http") ? "a" : Link
            return (
              <Item
                key={item.href}
                href={item.href}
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
                <span className="relative">{item.label}</span>
              </Item>
            )
          })}
        </nav>

        <div className="flex items-center gap-2 justify-self-end">
          <Link
            href="/dashboard"
            className="hidden items-center gap-2 rounded-full bg-brand-500 px-4 py-2 text-[13.5px] font-medium text-white shadow-[0_0_0_1px_rgba(196,181,253,0.25),0_8px_24px_-8px_rgba(124,92,191,0.9)] transition hover:bg-brand-400 md:inline-flex"
          >
            <LayoutDashboard className="h-4 w-4" /> Dashboard
          </Link>
          <button
            onClick={() => setOpen(v => !v)}
            className="grid h-11 w-11 place-items-center rounded-full bg-white/[0.08] text-white transition active:scale-95 md:hidden"
            aria-label="Open menu"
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
            aria-label="Menu"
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
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </motion.button>
            </div>

            <nav className="mt-6 flex flex-col">
              {headerNav.map((item, i) => {
                const Item = item.href.startsWith("http") ? "a" : Link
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
                      onClick={() => setOpen(false)}
                      className={cn("block py-1.5 font-display text-[26px] font-semibold tracking-tight transition-colors", active ? "text-white" : "text-white/55 active:text-white")}
                    >
                      {item.label}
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
                Invite
              </a>
              <a href={site.links.support} target="_blank" rel="noreferrer" className="rounded-full bg-white/[0.08] py-3 text-center text-sm font-medium text-white">
                Support
              </a>
              <Link href="/dashboard" onClick={() => setOpen(false)} className="col-span-2 flex items-center justify-center gap-2 rounded-full bg-brand-500 py-3 text-sm font-medium text-white">
                <LayoutDashboard className="h-4 w-4" /> Dashboard
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>, document.body)}
    </header>
  )
}
