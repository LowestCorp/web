// Overview statistics, shared so the request can start before the chart code has downloaded.
const TTL = 30_000
const memo = new Map<string, { at: number; value: Promise<unknown> }>()

export function loadActivity<T>(guildId: string, range: string): Promise<T> {
  const key = `${guildId}:${range}`
  const hit = memo.get(key)
  if (hit && Date.now() - hit.at < TTL) return hit.value as Promise<T>
  const value = fetch(`/dashboard/${guildId}/activity?range=${range}`, { cache: "no-store" })
    .then(r => (r.ok ? r.json() : Promise.reject(r.status)))
  memo.set(key, { at: Date.now(), value })
  value.catch(() => memo.delete(key))
  return value as Promise<T>
}
