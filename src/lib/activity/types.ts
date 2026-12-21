export interface Track {
  title: string
  artist: string
  artwork?: string | null
  /** milisegundos */
  length: number
  url?: string
  requestedBy?: string | null
}

export type LoopMode = "off" | "track" | "queue"

export interface ActivityState {
  current: Track | null
  /** ms */
  position: number
  paused: boolean
  loop: LoopMode
  /** 0-100 */
  volume: number
  shuffle: boolean
  autoplay: boolean
  autodj: boolean
  queue: Track[]
  color: string | null
}

export type ControlAction =
  | "pause" | "resume" | "skip" | "previous" | "shuffle" | "loop" | "volume"
  | "seek" | "autodj" | "automix" | "stop" | "remove" | "move"

export interface ActivityUser {
  id: string
  name: string
  avatar: string | null
}
