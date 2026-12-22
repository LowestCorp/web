import { botFetch } from "@/lib/admin/bot"

const TTL = 30_000
const memo = new Map<string, { at: number; value: Promise<string[]> }>()

/** IDs de los servidores (de la lista dada) donde está lowest. Caché de 30 s y peticiones en paralelo. */
export function installedServers(ids: string[]): Promise<string[]> {
  const key = [...ids].sort().join(",")
  const hit = memo.get(key)
  if (hit && Date.now() - hit.at < TTL) return hit.value
  const chunks: string[][] = []
  for (let i = 0; i < ids.length; i += 200) chunks.push(ids.slice(i, i + 200))
  const value = Promise.all(chunks.map(chunk =>
    botFetch<{ ids: string[] }>("/dashboard/servers", { method: "POST", body: JSON.stringify({ ids: chunk }) }),
  )).then(results => results.flatMap(r => r.ids))
  memo.set(key, { at: Date.now(), value })
  if (memo.size > 200) for (const [k, v] of memo) if (Date.now() - v.at >= TTL) memo.delete(k)
  value.catch(() => memo.delete(key))
  return value
}