"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { Menu, X } from "lucide-react"
import { AnimatePresence, motion } from "framer-motion"
import { cn } from "@/lib/utils"
import { nav } from "@/lib/site"
import { Logo, useSite } from "@/components/site/settings"
import { DiscordIcon } from "@/components/site/discord-icon"


export function SiteHeader() {
  const pathname = usePathname()
  const site = useSite()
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
        "sticky top-0 z-50 w-full transition-all duration-300",
        scrolled ? "bg-[#07060b]/70 backdrop-blur-xl" : "bg-transparent",
      )}
    >
      <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-5 md:grid md:grid-cols-[1fr_auto_1fr]">
        <Link href="/" className="group flex items-center gap-2.5 justify-self-start">
          <Logo size={32} className="transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105" />
          <span className="font-display text-[17px] font-semibold tracking-tight">{site.name}</span>
        </Link>

        <nav className="hidden items-center gap-0.5 rounded-full border border-white/[0.07] bg-white/[0.03] p-1 backdrop-blur md:flex">
          {nav.map(item => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`)
            // Docs vive en Mintlify (lowest.pro/docs por proxy): navegación normal, no del router.
            const Item = item.href === "/docs" ? "a" : Link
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
          <a
            href={site.links.invite}
            target="_blank"
            rel="noreferrer"
            className="hidden items-center gap-2 rounded-full bg-brand-500 px-4 py-2 text-[13.5px] font-medium text-white shadow-[0_0_0_1px_rgba(196,181,253,0.25),0_8px_24px_-8px_rgba(124,92,191,0.9)] transition hover:bg-brand-400 md:inline-flex"
          >
            <DiscordIcon className="h-4 w-4" /> Invite
          </a>
          <button
            onClick={() => setOpen(v => !v)}
            className="rounded-lg p-2 text-white/70 hover:bg-white/5 md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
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
              {nav.map(item =>
                item.href === "/docs" ? (
                  <a key={item.href} href={item.href} className="py-2.5 text-white/75 hover:text-white">
                    {item.label}
                  </a>
                ) : (
                  <Link key={item.href} href={item.href} className="py-2.5 text-white/75 hover:text-white">
                    {item.label}
                  </Link>
                ),
              )}
              <a href={site.links.invite} className="mt-2 rounded-full bg-brand-500 px-4 py-2.5 text-center font-medium">
                Invite {site.name}
              </a>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
