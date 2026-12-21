// node scripts/refresh-commands.mjs [optional path to a local bot catalog export]
import { readFile, writeFile } from "node:fs/promises"

const file = new URL("../src/data/commands.json", import.meta.url)
const response = await fetch("https://lowest.pro/api/lowest/commands", { signal: AbortSignal.timeout(15000) })
if (!response.ok) throw new Error(`Catalog HTTP ${response.status}`)
const catalog = await response.json()
const commands = catalog.categories.flatMap(c => c.commands)
if (!commands.length || commands.length !== catalog.total) throw new Error("Incomplete catalog")
const previous = JSON.parse(await readFile(process.argv[2] || file, "utf8"))
const key = cmd => `${cmd.category}:${cmd.name}`
const paths = new Map(previous.categories.flatMap(c => c.commands.map(cmd => [key(cmd), cmd])))
for (const cmd of commands) {
  const local = paths.get(key(cmd))
  cmd.slashPath ??= cmd.slash ? local?.slashPath ?? `/${cmd.name}` : null
  cmd.prefixPath ??= cmd.prefix ? cmd.name : null
}
await writeFile(file, JSON.stringify(catalog) + "\r\n")
console.log(`${commands.length} commands`)
