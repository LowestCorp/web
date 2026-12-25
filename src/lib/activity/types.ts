export interface Track {
  title: string
  artist: string
  artwork?: string | null
  /** milisegundos */
  length: number
  url?: string
  requestedBy?: string | null
  /** Artista que motivó la recomendación */
  because?: string
}

/** Recomendaciones e historial del propio usuario. */
export interface Feed {
  basis: "history" | "lastfm" | "queue" | "popular"
  tracks: Track[]
  recent: Track[]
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
  /** Lo que sonará cuando se acabe la cola (si ya se sabe) */
  upcoming: Track | null
  /** La música seguirá sola al acabar la cola */
  autoNext: boolean
  /** En el mismo canal que la música: puede controlarla */
  inCall: boolean
  /** Suena en otro canal del servidor */
  elsewhere: boolean
}

export type ControlAction =
  | "pause" | "resume" | "skip" | "previous" | "shuffle" | "loop" | "volume"
  | "seek" | "autodj" | "automix" | "stop" | "remove" | "move" | "playnow"

export interface ActivityUser {
  id: string
  name: string
  avatar: string | null
}
