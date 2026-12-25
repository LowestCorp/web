import { CommandsView } from "@/components/commands/commands-view"
import { getCommandCatalog } from "@/lib/api/catalog-server"

/** Static page rebuilt at most once a minute with the list of the running bot. */
export const revalidate = 60

export default async function CommandsPage() {
  return <CommandsView catalog={await getCommandCatalog()} />
}
