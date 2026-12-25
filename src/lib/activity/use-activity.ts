"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import type { ActivityState, ActivityUser, ControlAction, Feed, Track } from "./types"
import { DEMO_STATE, EMPTY_STATE, OPTIMISTIC, applyControl, normalizeState } from "./state"

class BotHttpError extends Error {}
function failure(e: unknown) {
  return e instanceof BotHttpError ? e.message : "Could not reach the bot. Please retry."
}

export interface ActivityApi {
  dismissError: () => void
  phase: "loading" | "ready" | "error"
  error: string | null
  mode: "discord" | "demo"
  online: boolean
  user: ActivityUser | null
  channelName: string | null
  state: ActivityState
  position: number
  /** `expect`: enlace o título de la canción de la cola sobre la que se actúa */
  control: (action: ControlAction, value?: unknown, expect?: string) => void
  enqueue: (t: Track | string, position?: "end" | "next" | number) => void
  /** null mientras carga */
  feed: Feed | null
  clearHistory: () => void
  /** Título recién añadido a la cola */
  added: string | null
}

export function useActivity(): ActivityApi {
  const [phase, setPhase] = useState<ActivityApi["phase"]>("loading")
  const [error, setError] = useState<string | null>(null)
  const [mode, setMode] = useState<ActivityApi["mode"]>("demo")
  const [online, setOnline] = useState(true)
  const [user, setUser] = useState<ActivityUser | null>(null)
  const [channelName, setChannelName] = useState<string | null>(null)
  const [state, setState] = useState<ActivityState>(DEMO_STATE)
  const [position, setPosition] = useState(0)
  const [feed, setFeed] = useState<Feed | null>(null)
  const [added, setAdded] = useState<string | null>(null)

  const token = useRef<string | null>(null)
  const guildId = useRef<string | null>(null)
  const stateRef = useRef<ActivityState>(DEMO_STATE)
  const base = useRef({ pos: 0, at: 0 })
  const modeRef = useRef<"discord" | "demo">("demo")

  // Orden de las lecturas: una respuesta anterior a la última escritura no pisa lo que ya se ve.
  const sync = useRef({ sent: 0, applied: 0, barrier: 0 })
  const volumeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const pollError = useRef<string | null>(null)

  const commit = useCallback((s: ActivityState) => {
    stateRef.current = s
    base.current = { pos: s.position, at: Date.now() }
    setState(s)
    setPosition(s.position)
  }, [])

  const nowPos = useCallback(() => {
    const s = stateRef.current
    if (!s.current || s.paused) return base.current.pos
    return Math.min(base.current.pos + (Date.now() - base.current.at), s.current.length || Infinity)
  }, [])

  const bot = useCallback(async (path: string, body?: unknown) => {
    const res = await fetch(path, {
      method: body === undefined ? "GET" : "POST",
      headers: { Authorization: `Bearer ${token.current}`, ...(body === undefined ? {} : { "Content-Type": "application/json" }) },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store", signal: AbortSignal.timeout(15000),
    })
    if (!res.ok) {
      const detail = await res.json().catch(() => null)
      throw new BotHttpError(`HTTP ${res.status}: ${typeof detail?.error === "string" ? detail.error.slice(0, 200) : "Request failed"}`)
    }
    return res.json().catch(() => null)
  }, [])

  const refresh = useCallback(async () => {
    if (modeRef.current !== "discord") return
    const id = ++sync.current.sent
    const stale = () => id <= sync.current.barrier || id <= sync.current.applied
    try {
      const raw = await bot(`/api/activity/state?guildId=${encodeURIComponent(guildId.current ?? "")}`)
      if (stale()) return
      sync.current.applied = id
      const next = normalizeState(raw ?? {})
      commit(volumeTimer.current ? { ...next, volume: stateRef.current.volume } : next)
      setOnline(true)
      const old = pollError.current
      pollError.current = null
      if (old) setError(e => (e === old ? null : e))
    } catch (e) {
      if (stale()) return
      pollError.current = failure(e)
      setOnline(e instanceof BotHttpError)
      setError(pollError.current)
    }
  }, [bot, commit])

  // Inicio: Discord SDK o demo.
  useEffect(() => {
    let dead = false
    const q = new URLSearchParams(window.location.search)
    const inDiscord = q.has("frame_id") && q.get("demo") !== "1"
    ;(async () => {
      if (!inDiscord) {
        modeRef.current = "demo"
        setMode("demo")
        setUser({ id: "0", name: "friend", avatar: null })
        setChannelName("Voice")
        commit(DEMO_STATE)
        setPhase("ready")
        return
      }
      modeRef.current = "discord"
      setMode("discord")
      try {
        const clientId = process.env.NEXT_PUBLIC_DISCORD_CLIENT_ID || '1449779503546241197'
        const { DiscordSDK } = await import("@discord/embedded-app-sdk")
        const sdk = new DiscordSDK(clientId)
        await sdk.ready()
        if (!sdk.guildId) throw new Error("Open this activity from a voice channel in a server")
        const { code } = await sdk.commands.authorize({
          client_id: clientId,
          response_type: "code",
          state: "",
          prompt: "none",
          scope: ["identify", "guilds"],
        })
        const tr = await fetch("/api/activity/token", {
          method: "POST",
          signal: AbortSignal.timeout(15000),
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code }),
        })
        if (!tr.ok) throw new Error(tr.status === 501 ? "Server is missing the Discord client secret" : "Token exchange failed")
        const { access_token } = await tr.json()
        const auth = await sdk.commands.authenticate({ access_token })
        token.current = access_token
        guildId.current = sdk.guildId
        const u = auth.user
        if (dead) return
        setUser({
          id: u.id,
          name: u.global_name || u.username,
          avatar: u.avatar ? `https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.png?size=64` : null,
        })
        if (sdk.channelId) {
          sdk.commands.getChannel({ channel_id: sdk.channelId }).then((c) => !dead && setChannelName(c?.name ?? null)).catch(() => {})
        }
        commit(EMPTY_STATE)
        setPhase("ready")
        refresh()
      } catch (e) {
        if (dead) return
        setError(e instanceof Error ? e.message : "Could not start the activity")
        setPhase("error")
      }
    })()
    return () => { dead = true }
  }, [commit, refresh])

  // Sondeo cada 2 s + interpolación local.
  useEffect(() => {
    if (phase !== "ready") return
    const poll = setInterval(refresh, 2000)
    const tick = setInterval(() => {
      let p = nowPos()
      const s = stateRef.current
      if (modeRef.current === "demo" && s.current && !s.paused && p >= s.current.length) {
        commit(applyControl(s, "skip", undefined, p))
        p = 0
      }
      setPosition(p)
    }, 250)
    return () => { clearInterval(poll); clearInterval(tick) }
  }, [phase, refresh, nowPos, commit])

  // Recomendaciones: al abrir y cada vez que cambia la canción.
  const trackKey = state.current ? state.current.url || state.current.title : ""
  useEffect(() => {
    if (phase !== "ready") return
    let dead = false
    // Se espera un poco para que el bot anote la canción que acaba de empezar.
    const timer = setTimeout(async () => {
      try {
        const next: Feed = mode === "demo"
          ? { basis: "popular", recent: [], tracks: (await (await fetch("/api/activity/picks")).json()).tracks ?? [] }
          : await bot(`/api/activity/foryou?guildId=${encodeURIComponent(guildId.current ?? "")}`)
        if (!dead) setFeed({ basis: next.basis, tracks: next.tracks ?? [], recent: next.recent ?? [] })
      } catch {
        if (!dead) setFeed(f => f ?? { basis: "popular", tracks: [], recent: [] })
      }
    }, trackKey ? 2500 : 0)
    return () => { dead = true; clearTimeout(timer) }
  }, [phase, mode, trackKey, bot])

  const clearHistory = useCallback(() => {
    bot("/api/activity/foryou", { guildId: guildId.current, clear: true })
      .then(() => setFeed(f => f && { ...f, recent: [] }))
      .catch(e => setError(failure(e)))
  }, [bot])

  useEffect(() => {
    if (!added) return
    const timer = setTimeout(() => setAdded(null), 2500)
    return () => clearTimeout(timer)
  }, [added])

  const control = useCallback((action: ControlAction, value?: unknown, expect?: string) => {
    const pos = nowPos()
    if (modeRef.current === "demo") {
      commit(applyControl(stateRef.current, action, value, pos))
      return
    }
    setError(null)
    if (OPTIMISTIC.includes(action)) {
      sync.current.barrier = sync.current.sent
      const current = stateRef.current
      commit(applyControl({ ...current, position: pos }, action, value, pos))
    }
    const send = () => bot("/api/activity/control", { guildId: guildId.current, action, ...(value === undefined ? {} : { value }), ...(expect ? { expect } : {}) })
      .catch(e => { setOnline(e instanceof BotHttpError); setError(failure(e)) })
      .finally(() => { sync.current.barrier = sync.current.sent; setTimeout(refresh, 300) })
    if (action !== "volume") { send(); return }
    // Arrastrar el volumen genera decenas de cambios: solo se envía el último.
    clearTimeout(volumeTimer.current)
    volumeTimer.current = setTimeout(() => { volumeTimer.current = undefined; send() }, 250)
  }, [bot, commit, nowPos, refresh])

  const enqueue = useCallback((t: Track | string, position: "end" | "next" | number = "end") => {
    if (modeRef.current === "demo") {
      if (typeof t === "string") return
      const s = stateRef.current
      const pos = nowPos()
      commit(s.current ? { ...s, position: pos, queue: position === "next" ? [t, ...s.queue] : [...s.queue, t] } : { ...s, current: t, position: 0, paused: false })
      setAdded(t.title)
      return
    }
    const payload = typeof t === "string" ? { query: t } : { trackUrl: t.url, query: `${t.title} ${t.artist}`.trim() }
    setError(null)
    bot("/api/activity/queue", { guildId: guildId.current, ...payload, position })
      .then(() => setAdded(typeof t === "string" ? t : t.title))
      .catch(e => { setOnline(e instanceof BotHttpError); setError(failure(e)) })
      .finally(() => { sync.current.barrier = sync.current.sent; setTimeout(refresh, 400) })
  }, [bot, commit, nowPos, refresh])

  return { phase, error, mode, online, user, channelName, state, position, control, enqueue, feed, clearHistory, added, dismissError: () => setError(null) }
}
