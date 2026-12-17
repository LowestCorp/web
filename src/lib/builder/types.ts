export type Spacing = "small" | "large"
export type BtnStyle = "blurple" | "gray" | "green" | "red" | "link"

export interface Btn {
  id: string
  label: string
  emoji?: string
  style: BtnStyle
  url?: string
  reply?: string
  disabled?: boolean
}

export interface Opt {
  id: string
  label: string
  description?: string
  emoji?: string
  reply?: string
}

export interface EmbedField {
  id: string
  name: string
  value: string
  inline: boolean
}

export interface Embed {
  id: string
  type: "embed"
  color?: string
  author?: { name: string; icon?: string; url?: string }
  title?: string
  url?: string
  description?: string
  fields: EmbedField[]
  thumbnail?: string
  image?: string
  footer?: { text: string; icon?: string }
  timestamp?: boolean
}

export type Child =
  | { id: string; type: "text"; content: string }
  | { id: string; type: "section"; content: string; thumbnail?: string; button?: Btn }
  | { id: string; type: "gallery"; items: { id: string; url: string }[] }
  | { id: string; type: "separator"; divider: boolean; spacing: Spacing }
  | { id: string; type: "buttons"; buttons: Btn[] }
  | { id: string; type: "select"; placeholder: string; min: number; max: number; disabled: boolean; options: Opt[] }

export type Container = { id: string; type: "container"; color?: string; spoiler?: boolean; children: Child[] }
export type ButtonPart = { id: string; type: "button"; button: Btn }

export type Part = Child | Container | Embed | ButtonPart

export interface Message {
  content: string
  parts: Part[]
}

export type PartType = Part["type"]
export type ChildType = Child["type"]

export const uid = () => Math.random().toString(36).slice(2, 9)

/** Un mensaje es V2 si tiene alguna parte que no sea embed ni botón clásico. */
export const isV2 = (m: Message) => m.parts.some(p => p.type !== "embed" && p.type !== "button")
export const isClassic = (m: Message) => m.parts.some(p => p.type === "embed" || p.type === "button")
