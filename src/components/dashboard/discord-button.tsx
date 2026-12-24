"use client"

import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Loader2 } from "lucide-react"
import { useT } from "@/components/site/locale"

/** "Continue with Discord": shrinks into a spinner while Discord opens, like "Open dashboard". */
export function DiscordButton({ href, children }: { href: string; children: React.ReactNode }) {
  const [loading, setLoading] = useState(false)
  const t = useT()
  // Coming back with the browser's back button restores the page as it was left.
  useEffect(() => {
    const reset = () => setLoading(false)
    window.addEventListener("pageshow", reset)
    return () => window.removeEventListener("pageshow", reset)
  }, [])

  return (
    <motion.div initial={false} animate={{ width: loading ? 48 : "100%" }} transition={{ type: "spring", stiffness: 380, damping: 34 }} className="mx-auto">
      <a
        href={href}
        aria-disabled={loading}
        aria-label={loading ? t("servers.opening") : undefined}
        onClick={e => {
          if (loading) e.preventDefault()
          else if (!e.ctrlKey && !e.metaKey && !e.shiftKey) setLoading(true)
        }}
        className="flex h-12 w-full items-center justify-center overflow-hidden rounded-full bg-brand-500 text-sm font-semibold shadow-lg shadow-brand-500/20 transition hover:bg-brand-600"
      >
        <AnimatePresence mode="wait" initial={false}>
          {loading ? (
            <motion.span key="l" initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}><Loader2 size={19} className="animate-spin" /></motion.span>
          ) : (
            <motion.span key="t" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2.5 whitespace-nowrap">
              <svg aria-hidden="true" width="21" viewBox="0 0 24 24" fill="currentColor"><path d="M20.3 4.4a20 20 0 0 0-5-1.5l-.7 1.4a18 18 0 0 0-5.2 0l-.7-1.4a20 20 0 0 0-5 1.5C.7 8.9-.2 13.3.2 17.7a20 20 0 0 0 6.1 3.1l1.3-2.1-2-1 .5-.4a14 14 0 0 0 11.8 0l.5.4-2 1 1.3 2.1a20 20 0 0 0 6.1-3.1c.4-5.1-.9-9.4-3.5-13.3ZM8 15.1c-1.2 0-2.1-1.1-2.1-2.4s.9-2.4 2.1-2.4 2.1 1.1 2.1 2.4-.9 2.4-2.1 2.4Zm8 0c-1.2 0-2.1-1.1-2.1-2.4s.9-2.4 2.1-2.4 2.1 1.1 2.1 2.4-.9 2.4-2.1 2.4Z"/></svg>
              {children}
            </motion.span>
          )}
        </AnimatePresence>
      </a>
    </motion.div>
  )
}
