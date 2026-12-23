"use client"

import { useEffect, useState } from "react"
import { site } from "@/lib/site"

export interface LiveStats {
  operational: boolean
  servers: number
  users: number
  commands: number
  latency: number
  shards: number
  shardsOnline: number
  incidents: number
  updatedAt?: string
}

export interface ShardInfo {
  id: number
  cluster: number
  online: boolean
  latency: number
  servers: number
  users: number
}

export interface StatusData extends Omit<LiveStats, "shards"> {
  totalShards: number
  fastest: number
  slowest: number
  lastRestart: number
  shards: ShardInfo[]
}

export interface Announcement {
  id: string
  title: string
  description: string
  status: "investigating" | "identified" | "monitoring" | "resolved"
  kind: "incident" | "announcement" | "maintenance" | "update"
  banner: boolean
  link: string | null
  /** May hold a legacy value: read it through normalizeTheme. */
  theme?: string
  bannerText?: string | null
  highlight?: string | null
  deadline?: string | null
  buttonText?: string | null
  affectedComponents: string[]
  createdAt: string
  updatedAt: string
}

async function getJSON<T>(path: string): Promise<T> {
  const res = await fetch(`${site.api}${path}`, { cache: "no-store", signal: AbortSignal.timeout(8000) })
  if (!res.ok) throw new Error(String(res.status))
  return res.json()
}

/** Hace polling a la API cada `every` ms mientras la pestaña está visible. */
export function usePoll<T>(path: string, every = 15000) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState(false)
  const [updated, setUpdated] = useState<number>(0)

  useEffect(() => {
    let alive = true
    let timer: ReturnType<typeof setTimeout>

    const tick = async () => {
      if (document.visibilityState === "visible") {
        try {
          const json = await getJSON<T>(path)
          if (!alive) return
          setData(json)
          setError(false)
          setUpdated(Date.now())
        } catch {
          if (alive) setError(true)
        }
      }
      timer = setTimeout(tick, every)
    }

    tick()
    const onVisible = () => document.visibilityState === "visible" && tick()
    document.addEventListener("visibilitychange", onVisible)
    return () => {
      alive = false
      clearTimeout(timer)
      document.removeEventListener("visibilitychange", onVisible)
    }
  }, [path, every])

  return { data, error, updated }
}

export const useLive = () => usePoll<LiveStats>("/live", 15000)
export const useStatus = () => usePoll<StatusData>("/status", 10000)
export const useAnnouncements = () =>
  usePoll<{ banner: Announcement | null; items: Announcement[] }>("/announcements", 60000)

export const compact = (n: number) =>
  n >= 1e6 ? `${(n / 1e6).toFixed(1).replace(/\.0$/, "")}M` : n >= 1e3 ? `${(n / 1e3).toFixed(1).replace(/\.0$/, "")}K` : String(n)
