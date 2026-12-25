import staticCatalog from "@/data/commands.json"
import type { BotCommand, Catalog, CommandCategory } from "@/lib/commands/catalog"

const API = process.env.LOWEST_API_URL || "http://nc.lynxnodes.es:25578"
const PRIVATE = /^(owner|staff|developer|dev)$/i

type Raw = Record<string, unknown>
const isObject = (v: unknown): v is Raw => !!v && typeof v === "object" && !Array.isArray(v)
const text = (v: unknown) => (typeof v === "string" ? v : "")
const list = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [])

type Bundled = { categories: { id: string; commands: { name: string; slashPath: string | null }[] }[] }
const bundledPaths = new Map(
  (staticCatalog as unknown as Bundled).categories.flatMap(c =>
    c.commands.map(cmd => [`${c.id}:${cmd.name}`, cmd.slashPath] as const),
  ),
)

/** Copy field by field so nothing else reaches the browser. */
function command(raw: unknown, category: string): BotCommand | null {
  if (!isObject(raw) || !text(raw.name)) return null
  if (raw.hidden || raw.ownerOnly || raw.staffOnly || raw.disabled || PRIVATE.test(text(raw.category))) return null
  const name = text(raw.name)
  const slash = raw.slash === true
  return {
    name,
    slash,
    prefix: raw.prefix === true,
    slashPath: slash ? text(raw.slashPath) || bundledPaths.get(`${category}:${name}`) || null : null,
    prefixPath: text(raw.prefixPath) || null,
    aliases: list(raw.aliases),
    description: text(raw.description),
    usage: text(raw.usage) || name,
    example: text(raw.example) || null,
    permissions: list(raw.permissions),
    subcommands: (Array.isArray(raw.subcommands) ? raw.subcommands : []).flatMap(s =>
      isObject(s) && text(s.name)
        ? [{ name: text(s.name), description: text(s.description), usage: text(s.usage) || undefined, ...(s.prefix === false ? { prefix: false } : {}) }]
        : [],
    ),
  }
}

function parse(data: unknown): Catalog | null {
  if (!isObject(data) || !Array.isArray(data.categories)) return null
  const categories: CommandCategory[] = []
  for (const c of data.categories) {
    if (!isObject(c) || !text(c.id) || !Array.isArray(c.commands)) return null
    const id = text(c.id)
    if (PRIVATE.test(id)) continue
    const commands = c.commands.flatMap(raw => command(raw, id) ?? [])
    if (commands.length) categories.push({ id, label: text(c.label) || id, commands })
  }
  if (!categories.length) return null
  return {
    categories,
    total: categories.reduce((n, c) => n + c.commands.length, 0),
    updatedAt: text(data.updatedAt) || undefined,
  }
}

export async function getCommandCatalog(): Promise<Catalog> {
  try {
    const res = await fetch(`${API}/commands`, { next: { revalidate: 60 }, signal: AbortSignal.timeout(4000) })
    if (!res.ok) throw new Error(String(res.status))
    const live = parse(await res.json())
    if (live) return live
  } catch {}
  return parse(staticCatalog)!
}
