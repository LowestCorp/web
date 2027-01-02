"use client"

import { createContext, useCallback, useContext, useEffect, useState } from "react"
import { DEFAULT_LOCALE, LOCALES, LOCALE_COOKIE, format, translate, type Messages } from "@/lib/i18n"
import { useSelectedLayoutSegment } from "next/navigation"

const Ctx = createContext(DEFAULT_LOCALE)

/**
 * The website is always English (visitors use their browser's translator). Only the Discord
 * Activity, where there is no translator, still follows the saved language.
 */
export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const activity = useSelectedLayoutSegment() === "activity"
  const [saved, setSaved] = useState(DEFAULT_LOCALE)

  useEffect(() => {
    const id = document.cookie.match(new RegExp(`(?:^|; )${LOCALE_COOKIE}=([a-z]{2})`))?.[1]
    if (id === "es") setSaved(id)
  }, [])

  const locale = activity ? saved : DEFAULT_LOCALE
  useEffect(() => { document.documentElement.lang = locale }, [locale])

  return <Ctx.Provider value={locale}>{children}</Ctx.Provider>
}

export function useT() {
  const locale = useContext(Ctx)
  return useCallback((key: string, vars?: Record<string, string | number>) => translate(locale, key, vars), [locale])
}

export function useLocale() {
  return useContext(Ctx)
}

export function useMessages<K extends string>(messages: Messages<K>) {
  const locale = useContext(Ctx)
  return useCallback((key: K, vars?: Record<string, string | number>) =>
    format(((locale === "es" && messages.es) || messages.en)[key] ?? key, vars), [locale, messages])
}
