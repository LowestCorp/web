import { CommandsView } from "@/components/commands/commands-view"
import { getCommandCatalog } from "@/lib/commands/catalog-server"

export const revalidate = 60

export default async function CommandsPage() {
  return <CommandsView catalog={await getCommandCatalog()} />
}
