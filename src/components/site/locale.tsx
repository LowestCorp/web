"use client"

import { createContext, useCallback, useContext, useEffect, useState } from "react"
import { DEFAULT_LOCALE, LOCALES, LOCALE_COOKIE, format, translate, type Messages } from "@/lib/i18n"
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

/** Current language id ("en" | "es"), e.g. for toLocaleDateString. */
export function useLocale() {
  return useContext(Ctx).locale
}

/** Like useT, for an area dictionary: keys are type-checked and English is the fallback. */
export function useMessages<K extends string>(messages: Messages<K>) {
  const { locale } = useContext(Ctx)
  return useCallback((key: K, vars?: Record<string, string | number>) =>
    format((locale === "es" ? messages.es : messages.en)[key] ?? key, vars), [locale, messages])
}

export function LanguageSelect({ className }: { className?: string }) {
  const { locale, setLocale } = useContext(Ctx)
  const t = useT()
  return (
    <div role="group" aria-label={t("language.label")} className={cn("flex w-fit gap-0.5 rounded-full border border-white/10 bg-white/[.03] p-0.5", className)}>
      {Object.entries(LOCALES).map(([id, dict]) => (
        <button
          key={id}
          type="button"
          onClick={() => setLocale(id)}
          aria-pressed={locale === id}
          title={dict["language.name"]}
          className={cn("rounded-full px-3 py-1 text-[12px] font-medium uppercase transition-colors", locale === id ? "bg-brand-500/30 text-white" : "text-white/50 hover:text-white")}
        >
          {id}
        </button>
      ))}
    </div>
  )
}