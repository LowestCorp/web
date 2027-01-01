"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import type { Events } from "@discord/embedded-app-sdk"
import type { ActivityState, ActivityUser, ControlAction, Feed, Library, Track } from "./types"
import { DEMO_STATE, EMPTY_STATE, OPTIMISTIC, applyControl, normalizeState } from "./state"

class BotHttpError extends Error {}
function failure(e: unknown) {
  return e instanceof BotHttpError ? e.message : "Could not reach the bot. Please retry."
}

export interface ActivityApi {
  dismissError: () => void
  phase: "loading" | "ready" | "error"
  retry: () => void
  /** The permission prompt was declined */
  denied: boolean
  /** Counts requests from a command to show the music screen */
  opening: number
  /** Discord's layout mode: 0 focused, 1 picture-in-picture, 2 grid */
  layout: number
  voice: boolean
  /** Asks the bot again right away */
  recheck: () => void
  error: string | null
  mode: "discord" | "demo"
  online: boolean
  user: ActivityUser | null
  channelName: string | null
  state: ActivityState
  position: number
  /** expect: link or title of the targeted queue song */
  control: (action: ControlAction, value?: unknown, expect?: string) => void
  enqueue: (t: Track | string, position?: "end" | "next" | number) => void
  feed: Feed | null
  clearHistory: () => void
  added: string | null
  /** Someone in the call just queued something */
  notice: { name: string; title: string; count: number } | null
  /** Read-only hub view; null outside Discord or on failure */
  load: <T>(view: string) => Promise<T | null>
  act: (body: Record<string, unknown> & { type: string }) => Promise<Record<string, unknown> | null>
  upload: (file: File, onProgress: (done: number) => void) => Promise<boolean>
  library: Library | null
  reloadLibrary: () => void
  isLiked: (t: Track) => boolean
  like: (t: Track, on: boolean) => void
}

const trackId = (t: Track) => (t.url || `${t.title}|${t.artist}`).toLowerCase()

function base64(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "")
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

/** What the demo shows where only the bot knows the answer. */
const DEMO_VIEWS: Record<string, unknown> = {
  hub: { canManage: true, pets: true, hasPet: false, recap: false, defaults: {} },
  wrapped: { plays: 0, minutes: 0, requested: 0, songCount: 0, artistCount: 0, songs: [], artists: [], times: [], lastfm: false },
  pets: { enabled: true, pet: null },
}

export function useActivity(): ActivityApi {
  const [phase, setPhase] = useState<ActivityApi["phase"]>("loading")
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [mode, setMode] = useState<ActivityApi["mode"]>("demo")
  const [online, setOnline] = useState(true)
  const [user, setUser] = useState<ActivityUser | null>(null)
  const [channelName, setChannelName] = useState<string | null>(null)
  const [state, setState] = useState<ActivityState>(DEMO_STATE)
  const [position, setPosition] = useState(0)
  const [feed, setFeed] = useState<Feed | null>(null)
  const [added, setAdded] = useState<string | null>(null)
  const [notice, setNotice] = useState<ActivityApi["notice"]>(null)
  const [library, setLibrary] = useState<Library | null>(null)
  const seenEvent = useRef(0)
  const opened = useRef(false)
  const [denied, setDenied] = useState(false)
  const [opening, setOpening] = useState(0)
  const [layout, setLayout] = useState(0)
  const [demoVoice, setDemoVoice] = useState(true)
  const sdkRef = useRef<InstanceType<typeof import("@discord/embedded-app-sdk").DiscordSDK> | null>(null)

  const token = useRef<string | null>(null)
  const guildId = useRef<string | null>(null)
  const stateRef = useRef<ActivityState>(DEMO_STATE)
  const base = useRef({ pos: 0, at: 0 })
  const modeRef = useRef<"discord" | "demo">("demo")

  // A read older than the last write must not overwrite the view.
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
      // The bot hands this out once, so it counts even if the rest of the answer is old.
      if (raw?.open === "music") setOpening((n) => n + 1)
      if (stale()) return
      sync.current.applied = id
      const next = normalizeState(raw ?? {})
      commit(volumeTimer.current ? { ...next, volume: stateRef.current.volume } : next)
      setOnline(true)
      const latest = next.events?.[next.events.length - 1]
      // Nothing is announced for what happened before opening.
      if (latest && latest.id > seenEvent.current) {
        if (opened.current) setNotice(latest)
        seenEvent.current = latest.id
      }
      opened.current = true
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

  useEffect(() => {
    let dead = false
    const q = new URLSearchParams(window.location.search)
    const inDiscord = q.has("frame_id") && q.get("demo") !== "1"
    ;(async () => {
      if (!inDiscord) {
        modeRef.current = "demo"
        setMode("demo")
        setDemoVoice(q.get("voice") !== "0")
        if (q.get("open") === "music") setOpening(1)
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
        // A second handshake in the same frame never answers, so a retry reuses it.
        const sdk = sdkRef.current ?? new DiscordSDK(clientId)
        sdkRef.current = sdk
        await sdk.ready()
        sdk.subscribe("ACTIVITY_LAYOUT_MODE_UPDATE" as Events.ACTIVITY_LAYOUT_MODE_UPDATE, (e) => !dead && setLayout(Number(e.layout_mode) || 0)).catch(() => {})
        if (!sdk.guildId) throw new Error("Open this activity from a voice channel in a server")
        // New scopes make Discord ask again, even for people who accepted the old ones.
        const { code } = await sdk.commands.authorize({
          client_id: clientId,
          response_type: "code",
          state: "",
          prompt: "none",
          scope: ["identify", "guilds", "role_connections.write"] as unknown as ["identify"],
        }).catch((e) => {
          if (!dead) setDenied(true)
          throw e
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
        // The first state says which screen to open on; the loading animation covers the wait.
        await Promise.race([refresh(), new Promise((done) => setTimeout(done, 4000))])
        if (!dead) setPhase("ready")
      } catch (e) {
        if (dead) return
        setError(e instanceof Error ? e.message : "Could not start the activity")
        setPhase("error")
      }
    })()
    return () => { dead = true }
  }, [commit, refresh, attempt])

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

  const trackKey = state.current ? state.current.url || state.current.title : ""
  useEffect(() => {
    if (phase !== "ready") return
    let dead = false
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
    // Volume dragging fires many changes: send only the last.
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

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(null), 4000)
    return () => clearTimeout(timer)
  }, [notice])

  const load = useCallback(async <T,>(view: string): Promise<T | null> => {
    if (modeRef.current !== "discord") return (DEMO_VIEWS[view] ?? null) as T | null
    try {
      return await bot(`/api/activity/data?guildId=${encodeURIComponent(guildId.current ?? "")}&view=${view}`) as T
    } catch (e) {
      setError(failure(e))
      return null
    }
  }, [bot])

  const act = useCallback(async (body: Record<string, unknown> & { type: string }) => {
    if (modeRef.current !== "discord") return null
    setError(null)
    try {
      return (await bot("/api/activity/act", { guildId: guildId.current, ...body })) as Record<string, unknown>
    } catch (e) {
      setError(failure(e))
      return null
    } finally {
      sync.current.barrier = sync.current.sent
      setTimeout(refresh, 400)
    }
  }, [bot, refresh])

  const reloadLibrary = useCallback(() => {
    load<Library>("library").then((l) => l && setLibrary(l))
  }, [load])

  useEffect(() => { if (phase === "ready") reloadLibrary() }, [phase, reloadLibrary])

  const upload = useCallback(async (file: File, onProgress: (done: number) => void) => {
    if (modeRef.current !== "discord") return false
    setError(null)
    const send = (body: Record<string, unknown>) => bot("/api/activity/upload", { guildId: guildId.current, ...body })
    try {
      const { id, chunk } = await send({ step: "begin", name: file.name, size: file.size })
      for (let index = 0; index * chunk < file.size; index++) {
        await send({ step: "chunk", id, index, data: await base64(file.slice(index * chunk, (index + 1) * chunk)) })
        onProgress(Math.min(1, ((index + 1) * chunk) / file.size))
      }
      await send({ step: "finish", id })
      reloadLibrary()
      return true
    } catch (e) {
      setError(failure(e))
      return false
    }
  }, [bot, reloadLibrary])

  const isLiked = useCallback((t: Track) => Boolean(library?.liked.some((l) => trackId(l) === trackId(t))), [library])
  const like = useCallback((t: Track, on: boolean) => {
    setLibrary((l) => l && { ...l, liked: on ? [...l.liked, t] : l.liked.filter((x) => trackId(x) !== trackId(t)) })
    act({ type: "like", track: t, on }).then(reloadLibrary)
  }, [act, reloadLibrary])

  const voice = mode === "demo" ? demoVoice : state.voice !== false

  return { opening, layout, denied, voice, recheck: refresh, phase, error, mode, online, user, channelName, state, position, control, enqueue, feed, clearHistory, added, notice, load, act, upload, library, reloadLibrary, isLiked, like, dismissError: () => setError(null), retry: () => { setError(null); setDenied(false); setPhase("loading"); setAttempt((n) => n + 1) } }
}
