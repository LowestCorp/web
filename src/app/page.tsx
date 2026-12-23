import { HomePage } from "@/components/home/home-page"
import staticCatalog from "@/data/commands.json"
import type { Catalog } from "@/lib/api/commands"

// Server component: only these three numbers reach the browser, not the whole catalog.
const catalog = staticCatalog as Catalog
const count = (...ids: string[]) =>
  catalog.categories.filter(c => ids.includes(c.id)).reduce((n, c) => n + c.commands.length, 0)
const plus = (n: number) => `${Math.max(5, Math.floor(n / 5) * 5)}+`

export default function Home() {
  return <HomePage total={catalog.total} security={plus(count("moderation", "security"))} commands={plus(catalog.total)} />
}
