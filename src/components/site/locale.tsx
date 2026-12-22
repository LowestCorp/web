"use client"

import { createContext, useCallback, useContext, useEffect, useState } from "react"
import { DEFAULT_LOCALE, LOCALES, LOCALE_COOKIE, translate } from "@/lib/i18n"
import { cn } from "@/lib/utils"

const Ctx = createContext<{ locale: string; setLocale: (id: string) => void }>({ locale: DEFAULT_LOCALE, setLocale: () => {} })

/**
 * The cookie is read in the browser, not with cookies() on the server: pages stay static/cacheable
 * and the server always renders English (Spanish applies right after hydration).
 */
export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setState] = useState(DEFAULT_LOCALE)

  useEffect(() => {
    const saved = document.cookie.match(new RegExp(`(?:^|; )${LOCALE_COOKIE}=([a-z]{2})`))?.[1]
    if (saved && Object.hasOwn(LOCALES, saved)) setState(saved)
  }, [])

  useEffect(() => { document.documentElement.lang = locale }, [locale])

  const setLocale = useCallback((id: string) => {
    document.cookie = `${LOCALE_COOKIE}=${id}; path=/; max-age=31536000; samesite=lax`
    setState(id)
  }, [])

  return <Ctx.Provider value={{ locale, setLocale }}>{children}</Ctx.Provider>
}

export function useT() {
  const { locale } = useContext(Ctx)
  return useCallback((key: string, vars?: Record<string, string | number>) => translate(locale, key, vars), [locale])
}

export function LanguageSelect({ className }: { className?: string }) {
  const { locale, setLocale } = useContext(Ctx)
  const t = useT()
  return (
    <select
      aria-label={t("language.label")}
      value={locale}
      onChange={e => setLocale(e.target.value)}
      className={cn("block w-fit rounded-full border border-white/10 bg-[#0f0d14] px-3 py-1.5 text-[13px] text-white/70", className)}
    >
      {Object.entries(LOCALES).map(([id, dict]) => <option key={id} value={id}>{dict["language.name"]}</option>)}
    </select>
  )
}