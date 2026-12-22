import { en } from "./en"
import { es } from "./es"

/** English is the source and fallback. To add a language: create <id>.ts typed as Dictionary and register it here. */
export const LOCALES: Record<string, Record<string, string>> = { en, es }
export const DEFAULT_LOCALE = "en"
export const LOCALE_COOKIE = "lang"

export function translate(locale: string, key: string, vars: Record<string, string | number> = {}) {
  const text = LOCALES[locale]?.[key] ?? LOCALES[DEFAULT_LOCALE][key] ?? key
  return text.replace(/\{(\w+)\}/g, (all, name: string) => (name in vars ? String(vars[name]) : all))
}