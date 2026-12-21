import staticCatalog from "@/data/commands.json"
import { site } from "@/lib/site"

export interface BotCommand {
  slashPath?: string | null
  prefixPath?: string | null
  name: string
  aliases: string[]
  category: string
  description: string
  usage: string
  example: string | null
  parameters: string[]
  permissions: string[]
  cooldown: number
  type: "prefix" | "slash" | "hybrid"
  prefix: boolean
  slash: boolean
  subcommands: { name: string; description: string }[]
  disabled: boolean
}

export interface CommandCategory {
  id: string
  label: string
  commands: BotCommand[]
}

export interface Catalog {
  categories: CommandCategory[]
  total: number
  updatedAt?: string
}

const CACHE_KEY = "lowest_catalog_v3"
const paths = new Map((staticCatalog as Catalog).categories.flatMap(c => c.commands.map(cmd => [`${cmd.category}:${cmd.name}`, cmd.slashPath] as const)))
const CACHE_MS = 60 * 1000

/** Catálogo en vivo desde la API del bot; si falla, el JSON exportado. */
export async function fetchCatalog(): Promise<{ catalog: Catalog; live: boolean }> {
  try {
    const cached = typeof window !== "undefined" ? localStorage.getItem(CACHE_KEY) : null
    if (cached) {
      const { at, data } = JSON.parse(cached)
      if (Date.now() - at < CACHE_MS && data?.categories?.length) return { catalog: data, live: true }
    }
  } catch {}

  try {
    const res = await fetch(`${site.api}/commands`, { signal: AbortSignal.timeout(5000) })
    if (!res.ok) throw new Error(String(res.status))
    const data: Catalog = await res.json()
    if (!data?.categories?.length) throw new Error("empty")
    for (const category of data.categories) for (const cmd of category.commands) {
      if (cmd.slash && !cmd.slashPath) cmd.slashPath = paths.get(`${cmd.category}:${cmd.name}`)
    }
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), data }))
    } catch {}
    return { catalog: data, live: true }
  } catch {
    return { catalog: staticCatalog as Catalog, live: false }
  }
}

export const staticTotal = (staticCatalog as Catalog).total

export function prettyPermission(p: string) {
  return p.replace(/([a-z])([A-Z])/g, "$1 $2")
}
