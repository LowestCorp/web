"use client"

import { createContext, useContext } from "react"
import { Btn, Child, ChildType, Container, Message, Part, PartType, uid } from "@/lib/builder/types"
import { Feature } from "@/lib/builder/variables"

export interface EditorApi {
  msg: Message
  edit: (fn: (draft: Message) => void, opts?: { merge?: string }) => void
  selected: string | null
  select: (id: string | null) => void
  problems: Map<string, string[]>
  feature: Feature | null
  /** Id de la parte que se está arrastrando. */
  dragging: string | null
  setDragging: (id: string | null) => void
}

export const EditorCtx = createContext<EditorApi | null>(null)
export const useEditor = () => useContext(EditorCtx)!

/** Busca la lista (mensaje o container) donde está una parte. */
export function locate(msg: Message, id: string): { list: (Part | Child)[]; index: number; container: Container | null } | null {
  const i = msg.parts.findIndex(p => p.id === id)
  if (i !== -1) return { list: msg.parts, index: i, container: null }
  for (const p of msg.parts) {
    if (p.type !== "container") continue
    const j = p.children.findIndex(c => c.id === id)
    if (j !== -1) return { list: p.children, index: j, container: p }
  }
  return null
}

export function findPart(msg: Message, id: string): Part | Child | null {
  const at = locate(msg, id)
  return at ? at.list[at.index] : null
}

export const newButton = (style: Btn["style"] = "gray"): Btn => ({ id: uid(), label: "", style })

export function create(type: PartType | ChildType): Part {
  switch (type) {
    case "text":
      return { id: uid(), type, content: "" }
    case "section":
      return { id: uid(), type, content: "", thumbnail: "" }
    case "gallery":
      return { id: uid(), type, items: [{ id: uid(), url: "" }] }
    case "separator":
      return { id: uid(), type, divider: true, spacing: "small" }
    case "buttons":
      return { id: uid(), type, buttons: [newButton()] }
    case "select":
      return { id: uid(), type, placeholder: "", min: 1, max: 1, disabled: false, options: [{ id: uid(), label: "Option 1" }] }
    case "container":
      return { id: uid(), type, children: [{ id: uid(), type: "text", content: "" }] }
    case "embed":
      return { id: uid(), type, color: "#7c5cbf", title: "", description: "", fields: [] }
    case "button":
      return { id: uid(), type, button: newButton() }
  }
}

/** Copia con ids nuevos (para duplicar). */
export function cloneWithIds<T extends Part | Child>(p: T): T {
  const c = structuredClone(p) as Part
  c.id = uid()
  if (c.type === "container") c.children = c.children.map(cloneWithIds)
  if (c.type === "buttons") c.buttons = c.buttons.map(b => ({ ...b, id: uid() }))
  if (c.type === "select") c.options = c.options.map(o => ({ ...o, id: uid() }))
  if (c.type === "gallery") c.items = c.items.map(i => ({ ...i, id: uid() }))
  if (c.type === "embed") c.fields = c.fields.map(f => ({ ...f, id: uid() }))
  if (c.type === "button") c.button = { ...c.button, id: uid() }
  return c as T
}

export const PART_LABEL: Record<string, string> = {
  text: "Text",
  section: "Section",
  gallery: "Gallery",
  separator: "Separator",
  buttons: "Row of buttons",
  select: "Select",
  container: "Container",
  embed: "Embed",
  button: "Button",
}
