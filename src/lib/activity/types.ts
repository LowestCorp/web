export interface Track {
  title: string
  artist: string
  artwork?: string | null
  /** milliseconds */
  length: number
  url?: string
  requestedBy?: string | null
  because?: string
  albumId?: string
  artistId?: string
}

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
  upcoming: Track | null
  autoNext: boolean
  inCall: boolean
  elsewhere: boolean
  /** The viewer is in a voice channel */
  voice?: boolean
  effect?: string
  tune?: { speed: number; bass: number; treble: number } | null
  events?: { id: number; name: string; title: string; count: number }[]
}

export interface Playlist { name: string; tracks: Track[] }
export interface Upload { id: string; title: string; size: number; length: number }
export interface Library { liked: Track[]; playlists: Playlist[]; uploads: Upload[] }

export type ControlAction =
  | "pause" | "resume" | "skip" | "previous" | "shuffle" | "loop" | "volume"
  | "seek" | "autodj" | "automix" | "stop" | "remove" | "move" | "playnow" | "clear" | "halt"

export interface ActivityUser {
  id: string
  name: string
  avatar: string | null
}
