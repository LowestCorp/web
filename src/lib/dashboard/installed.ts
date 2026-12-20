import { botFetch } from "@/lib/admin/bot"

/** IDs de los servidores (de la lista dada) donde estÃ¡ lowest. */
export async function installedServers(ids: string[]) {
  const installed: string[] = []
  for (let i = 0; i < ids.length; i += 200) {
    const result = await botFetch<{ ids: string[] }>("/dashboard/servers", {
      method: "POST", body: JSON.stringify({ ids: ids.slice(i, i + 200) }),
    })
    installed.push(...result.ids)
  }
  return installed
}
