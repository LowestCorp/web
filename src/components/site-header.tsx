"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { Menu, X } from "lucide-react"
import { AnimatePresence, motion } from "framer-motion"
import { cn } from "@/lib/utils"
import { nav, site } from "@/lib/site"

export function SiteHeader() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => setOpen(false), [pathname])

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-colors duration-300",
        scrolled ? "border-b border-white/[0.06] bg-[#07060b]/80 backdrop-blur-xl" : "border-b border-transparent",
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Link href="/" className="group flex items-center gap-2.5">
          <Image src="/lowest.png" alt="lowest" width={30} height={30} className="rounded-lg transition-transform group-hover:-rotate-6" />
          <span className="font-display text-lg font-semibold tracking-tight">lowest</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {nav.map(item => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm transition-colors",
                  active ? "text-white" : "text-white/55 hover:text-white",
                )}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <a href={site.discord} target="_blank" rel="noreferrer" className="rounded-lg px-3 py-2 text-sm text-white/55 transition-colors hover:text-white">
            Support
          </a>
          <Link
            href={site.invite}
            className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white shadow-[0_0_0_1px_rgba(196,181,253,0.25),0_8px_24px_-8px_rgba(124,92,191,0.8)] transition hover:bg-brand-400"
          >
            Add to Discord
          </Link>
        </div>

        <button
          onClick={() => setOpen(v => !v)}
          className="rounded-lg p-2 text-white/70 hover:bg-white/5 md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-white/[0.06] bg-[#07060b]/95 backdrop-blur-xl md:hidden"
          >
            <div className="flex flex-col px-5 py-3">
              {nav.map(item => (
                <Link key={item.href} href={item.href} className="py-2.5 text-white/75 hover:text-white">
                  {item.label}
                </Link>
              ))}
              <a href={site.discord} className="py-2.5 text-white/75 hover:text-white">
                Support
              </a>
              <Link href={site.invite} className="mt-2 rounded-lg bg-brand-500 px-4 py-2.5 text-center font-medium">
                Add to Discord
              </Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
