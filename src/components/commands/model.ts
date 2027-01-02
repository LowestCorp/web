import type { BotCommand, Catalog } from "@/lib/commands/catalog"

export type Mode = "slash" | "prefix"
export const SIGN: Record<Mode, string> = { slash: "/", prefix: "," }

export interface Sub {
  path: string
  description: string
  usage: string
}

export interface Entry {
  key: string
  name: string
  path: string
  category: string
  description: string
  usage: string
  aliases: string[]
  example: string | null
  permissions: string[]
  subs: Sub[]
  /** Lowercase text the search runs on. */
  text: string
}

const clean = (usage: string) => usage.replace(/^[,./!?$]/, "")
const argsOf = (usage: string) => usage.match(/\s+[<[(].*$/)?.[0] ?? ""

function entry(cmd: BotCommand, category: string, mode: Mode): Entry {
  const slashName = cmd.slashPath?.replace(/^\//, "")
  // A slash path under the command's own name is just one of its subcommands: keep the group name.
  // Elsewhere ("channelinfo" is "/channel info") it replaces the name, and its mirror subcommand is dropped.
  const group = cmd.subcommands.length > 0 && !!slashName?.startsWith(`${cmd.name} `)
  const mirror = group ? undefined : cmd.subcommands.find(s => s.name === slashName && s.name !== cmd.name)
  const path = (mode === "slash" ? (group ? null : slashName) : cmd.prefixPath?.replace(/^\//, "")) || cmd.name
  const own = clean(mode === "slash" && mirror?.usage ? mirror.usage : cmd.usage)
  const usage = path === cmd.name ? own : path + argsOf(own)
  const subs = cmd.subcommands
    .filter(s => s !== mirror && (mode === "slash" || s.prefix !== false))
    .map(s => {
      const name = mode === "prefix" && s.name.startsWith(`${cmd.name} `) ? path + s.name.slice(cmd.name.length) : s.name
      return { path: name, description: s.description, usage: name + argsOf(s.usage ?? "") }
    })
  return {
    key: `${category}:${cmd.name}`,
    name: cmd.name,
    path,
    category,
    description: cmd.description,
    usage,
    aliases: cmd.aliases,
    example: cmd.example ? clean(cmd.example) : null,
    permissions: cmd.permissions,
    subs,
    text: [path, cmd.name, ...cmd.aliases, cmd.description, ...subs.flatMap(s => [s.path, s.description])].join("\n").toLowerCase(),
  }
}

export function buildEntries(catalog: Catalog, mode: Mode): Entry[] {
  return catalog.categories.flatMap(c =>
    c.commands
      .filter(cmd => (mode === "slash" ? cmd.slash : cmd.prefix))
      .map(cmd => entry(cmd, c.id, mode))
      .sort((a, b) => a.path.localeCompare(b.path)),
  )
}

/** Lower is better: exact name, name prefix, name, alias or subcommand, description. */
export function rank(e: Entry, terms: string[]) {
  const q = terms.join(" ")
  if (e.path === q || e.name === q) return 0
  if (e.path.startsWith(q)) return 1
  if (terms.every(t => e.path.includes(t))) return 2
  if (e.aliases.includes(q)) return 2
  if (terms.every(t => e.aliases.some(a => a.includes(t)) || e.subs.some(s => s.path.includes(t)))) return 3
  return 4
}

export interface Token {
  kind: "required" | "optional" | "note" | "text"
  value: string
}

/** Splits "ban <member> [reason]" into its name and parameter tokens. */
export function tokens(usage: string): Token[] {
  return usage
    .split(/(<[^>]*>|\[[^\]]*\]|\([^)]*\))/g)
    .map(p => p.trim())
    .filter(Boolean)
    .map(p =>
      p.startsWith("<")
        ? { kind: "required", value: p.slice(1, -1) }
        : p.startsWith("[")
          ? { kind: "optional", value: p.slice(1, -1) }
          : p.startsWith("(")
            ? { kind: "note", value: p.slice(1, -1) }
            : { kind: "text", value: p },
    )
}
