import "server-only"

/* eslint-disable @typescript-eslint/no-explicit-any */
export async function deezer(path: string): Promise<any> {
  try {
    const res = await fetch(`https://api.deezer.com/${path}`, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(7000) })
    const json = res.ok ? await res.json() : null
    return json?.error ? null : json
  } catch {
    return null
  }
}

export async function releases() {
  const json = await deezer("editorial/0/releases?limit=20")
  return (json?.data ?? []).map((a: any) => ({ id: String(a.id), title: String(a.title ?? ""), artist: String(a.artist?.name ?? ""), art: a.cover_big ?? a.cover_medium ?? null }))
}