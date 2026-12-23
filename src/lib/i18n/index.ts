import { en } from "./en"
import { es } from "./es"

/** English is the source and fallback. To add a language: create <id>.ts typed as Dictionary and register it here. */
export const LOCALES: Record<string, Record<string, string>> = { en, es }
export const DEFAULT_LOCALE = "en"
export const LOCALE_COOKIE = "lang"

/** Strings of one area of the site (src/lib/i18n/areas): only the routes that import it download them. */
export type Messages<K extends string = string> = { en: Record<K, string>; es: Record<K, string> }

export function format(text: string, vars: Record<string, string | number> = {}) {
  return text.replace(/\{(\w+)\}/g, (all, name: string) => (name in vars ? String(vars[name]) : all))
}

export function translate(locale: string, key: string, vars?: Record<string, string | number>) {
  return format(LOCALES[locale]?.[key] ?? LOCALES[DEFAULT_LOCALE][key] ?? key, vars)
}
