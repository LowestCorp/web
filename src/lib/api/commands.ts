/** What the commands page receives: only public fields (see catalog-server.ts). */
export interface BotCommand {
  slashPath: string | null
  prefixPath: string | null
  name: string
  aliases: string[]
  description: string
  usage: string
  example: string | null
  permissions: string[]
  prefix: boolean
  slash: boolean
  subcommands: { name: string; description: string; usage?: string; prefix?: boolean }[]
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

export function prettyPermission(p: string) {
  return p.replace(/([a-z])([A-Z])/g, "$1 $2")
}
