export type Spacing = "small" | "large"

export interface LinkButton {
  label: string
  url: string
  emoji?: string
}

export interface MediaItem {
  url: string
  spoiler?: boolean
}

export interface EmbedField {
  name: string
  value: string
  inline: boolean
}

export type Child =
  | { id: string; type: "text"; content: string }
  | { id: string; type: "section"; content: string; thumbnail?: string; button?: LinkButton }
  | { id: string; type: "gallery"; items: MediaItem[] }
  | { id: string; type: "separator"; divider: boolean; spacing: Spacing }
  | { id: string; type: "buttons"; buttons: LinkButton[] }

export type Part =
  | Child
  | { id: string; type: "container"; color?: string; children: Child[] }
  | {
      id: string
      type: "embed"
      color?: string
      url?: string
      title?: string
      description?: string
      author?: { name: string; icon?: string; url?: string }
      footer?: { text: string; icon?: string }
      thumbnail?: string
      image?: string
      timestamp?: boolean
      fields: EmbedField[]
    }

export interface Message {
  content: string
  parts: Part[]
}

export type PartType = Part["type"]

export const uid = () => Math.random().toString(36).slice(2, 9)
