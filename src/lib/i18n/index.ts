import { en } from "./en"

/** The website is English only; `es` exists just for the Discord Activity. */
export const LOCALES: Record<string, Record<string, string>> = { en }
export const DEFAULT_LOCALE = "en"
export const LOCALE_COOKIE = "lang"

export type Messages<K extends string = string> = { en: Record<K, string>; es?: Record<K, string> }

export function format(text: string, vars: Record<string, string | number> = {}) {
  return text.replace(/\{(\w+)\}/g, (all, name: string) => (name in vars ? String(vars[name]) : all))
}

export function translate(locale: string, key: string, vars?: Record<string, string | number>) {
  return format(LOCALES[locale]?.[key] ?? LOCALES[DEFAULT_LOCALE][key] ?? key, vars)
}
