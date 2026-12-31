import type { ActivityState, ControlAction, LoopMode, Track } from "./types"

export const DEFAULT_COLOR = "#7c5cbf"

export const EMPTY_STATE: ActivityState = {
  current: null, position: 0, paused: false, loop: "off", volume: 80,
  shuffle: false, autoplay: false, autodj: false, queue: [], color: null,
  upcoming: null, autoNext: false, inCall: false, elsewhere: false,
}

export function fmtTime(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`
}

export function img(url?: string | null) {
  return url ? `/api/activity/img?u=${encodeURIComponent(url)}` : null
}

export function normalizeLoop(v: unknown): LoopMode {
  if (v === true || v === "queue" || v === "all") return "queue"
  if (v === "track" || v === "song" || v === "one") return "track"
  return "off"
}

export function normalizeState(raw: Partial<ActivityState> & Record<string, unknown>): ActivityState {
  return {
    ...EMPTY_STATE,
    ...raw,
    loop: normalizeLoop(raw.loop),
    queue: Array.isArray(raw.queue) ? (raw.queue as Track[]) : [],
    current: (raw.current as Track | null) ?? null,
    position: Number(raw.position) || 0,
    volume: Number.isFinite(Number(raw.volume)) ? Number(raw.volume) : 80,
    color: typeof raw.color === "string" && /^#[0-9a-f]{6}$/i.test(raw.color) ? raw.color : null,
  }
}

export function applyControl(s: ActivityState, action: ControlAction, value: unknown, pos: number): ActivityState {
  switch (action) {
    case "pause": return { ...s, paused: true, position: pos }
    case "resume": return { ...s, paused: false, position: pos }
    case "shuffle": return { ...s, shuffle: typeof value === "boolean" ? value : !s.shuffle }
    case "loop": {
      const order: LoopMode[] = ["off", "queue", "track"]
      const next = typeof value === "string" ? normalizeLoop(value) : order[(order.indexOf(s.loop) + 1) % 3]
      return { ...s, loop: next }
    }
    case "volume": return { ...s, volume: Math.max(0, Math.min(100, Number(value) || 0)) }
    case "seek": return { ...s, position: Math.max(0, Number(value) || 0) }
    case "autodj": return { ...s, autodj: typeof value === "boolean" ? value : !s.autodj }
    case "automix": return { ...s, autoplay: typeof value === "boolean" ? value : !s.autoplay }
    case "stop": return { ...s, current: null, queue: [], position: 0 }
    case "previous": return { ...s, position: 0 }
    case "skip": {
      if (s.loop === "track" && s.current) return { ...s, position: 0 }
      const [next, ...rest] = s.queue
      const queue = s.loop === "queue" && s.current ? [...rest, s.current] : rest
      return { ...s, current: next ?? null, queue: next ? queue : [], position: 0, paused: false }
    }
    case "playnow": {
      const picked = s.queue[Number(value)]
      return picked ? { ...s, current: picked, queue: s.queue.filter((_, i) => i !== Number(value)), position: 0, paused: false } : s
    }
    case "clear": return { ...s, queue: [] }
    case "halt": return { ...s, current: null, queue: [], position: 0, autoplay: false, autodj: false, loop: "off" }
    case "remove": return { ...s, queue: s.queue.filter((_, i) => i !== Number(value)) }
    case "move": {
      const { from, to } = (value ?? {}) as { from?: number; to?: number }
      if (from == null || to == null || from === to || !s.queue[from] || to < 0 || to >= s.queue.length) return s
      const q = [...s.queue]
      const [t] = q.splice(from, 1)
      q.splice(to, 0, t)
      return { ...s, queue: q }
    }
  }
}

export const OPTIMISTIC: ControlAction[] = ["pause", "resume", "shuffle", "loop", "volume", "seek", "autodj", "automix", "remove", "move", "clear"]

export const DEMO_STATE: ActivityState = {
  ...EMPTY_STATE,
  current: { title: "Midnight Drive", artist: "Demo Artist", artwork: null, length: 214000, requestedBy: "demo" },
  position: 42000,
  volume: 70,
  inCall: true,
  queue: [
    { title: "Neon Skyline", artist: "Demo Artist", artwork: null, length: 187000 },
    { title: "Low Tide", artist: "Sample Band", artwork: null, length: 203000 },
    { title: "Paper Moons", artist: "Sample Band", artwork: null, length: 176000 },
    { title: "Afterglow", artist: "Placeholder", artwork: null, length: 241000 },
  ],
}
