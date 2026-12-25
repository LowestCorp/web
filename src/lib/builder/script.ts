/**
 * Scripts del builder en el mismo formato que bleed (el bot lo entiende con ,ce,
 * ,welcome add, ,goodbye add, ,boosts add, ,levels message y ,autoresponder add).
 *
 * Mensaje normal (embed + botones):
 *   {embed}$v{color: #7c5cbf}$v{message: Hi {user.mention}}$v{title: Welcome}$v{description: ...}
 *   $v{field: Name && Value && inline}$v{thumbnail: {user.avatar}}$v{footer: text && icon}$v{timestamp}
 *   $v{button: green && Say hi && 👋 && reply: Hey {user.mention}!}
 *
 * Components V2:
 *   {container}{color: #7c5cbf}{content: Hello}{thumbnail: {user.avatar}}{/container}
 *   {image: url && url}{separator}{button1}{button: gray && row && 1 && Click && && reply: Hi}
 *   {select1}{select: 1 && Pick one && 1 && 1 && enabled}{option: 1 && Option && desc && && reply: ...}
 */
import { Btn, BtnStyle, Child, Container, Embed, Message, Opt, Part, isV2, uid } from "./types"
import { fromScript as fromLegacy } from "./legacy"

/* ───────────── generar ───────────── */

const clean = (v?: string) => (v ?? "").trim()

/** Valor de un botón: style && [row && n &&] label && emoji && action */
function btn(b: Btn, row?: number) {
  const action = b.style === "link" ? clean(b.url) : b.reply ? `reply: ${b.reply}` : ""
  const parts = [b.style, ...(row ? ["row", String(row)] : []), clean(b.label), ...(clean(b.emoji) ? [clean(b.emoji)] : []), action]
  if (b.disabled) parts.push("disabled")
  while (parts.length && parts[parts.length - 1] === "") parts.pop()
  return parts.join(" && ").replace(/&&\s+&&/g, "&& &&")
}

function child(c: Child, ctx: { row: number; select: number }): string[] {
  switch (c.type) {
    case "text":
      return [`{content: ${c.content}}`]
    case "section":
      if (c.button) return [`{content: ${c.content}}`, `{accessory: ${btn(c.button)}}`]
      return [`{content: ${c.content}}`, `{thumbnail: ${clean(c.thumbnail)}}`]
    case "gallery":
      return [`{image: ${c.items.map(i => clean(i.url)).join(" && ")}}`]
    case "separator": {
      const opts = [c.spacing === "large" ? "large" : "", c.divider ? "" : "invisible"].filter(Boolean)
      return [opts.length ? `{separator: ${opts.join(" && ")}}` : "{separator}"]
    }
    case "buttons": {
      const n = ++ctx.row
      return [`{button${n}}`, ...c.buttons.map(b => `{button: ${btn(b, n)}}`)]
    }
    case "select": {
      const n = ++ctx.select
      return [
        `{select${n}}`,
        `{select: ${n} && ${clean(c.placeholder)} && ${c.min} && ${c.max} && ${c.disabled ? "disabled" : "enabled"}}`.replace(/&&\s+&&/g, "&& &&"),
        ...c.options.map((o, i) => {
          const parts = [String(i + 1), clean(o.label), clean(o.description), clean(o.emoji)]
          if (o.reply) parts.push(`reply: ${o.reply}`)
          while (parts.length > 2 && parts[parts.length - 1] === "") parts.pop()
          return `{option: ${parts.join(" && ").replace(/&&\s+&&/g, "&& &&")}}`
        }),
      ]
    }
  }
}

function embed(e: Embed, content?: string): string[] {
  const out = ["{embed}"]
  const add = (s: string) => out.push(`$v${s}`)
  if (clean(e.color)) add(`{color: ${e.color}}`)
  if (content && clean(content)) add(`{message: ${content}}`)
  if (e.author && clean(e.author.name)) add(`{author: ${[e.author.name, clean(e.author.icon), clean(e.author.url)].filter((v, i, a) => v || a.slice(i).some(Boolean)).join(" && ")}}`)
  if (clean(e.title)) add(`{title: ${e.title}}`)
  if (clean(e.url)) add(`{url: ${e.url}}`)
  if (clean(e.description)) add(`{description: ${e.description}}`)
  for (const f of e.fields) add(`{field: ${f.name} && ${f.value}${f.inline ? " && inline" : ""}}`)
  if (clean(e.thumbnail)) add(`{thumbnail: ${e.thumbnail}}`)
  if (clean(e.image)) add(`{image: ${e.image}}`)
  if (e.footer && clean(e.footer.text)) add(`{footer: ${e.footer.text}${clean(e.footer.icon) ? ` && ${e.footer.icon}` : ""}}`)
  if (e.timestamp) add("{timestamp}")
  return out
}

/** Líneas del script (para mostrarlo); `toScript` las une sin saltos. */
export function scriptLines(msg: Message): string[] {
  if (!msg.parts.length) return clean(msg.content) ? [msg.content] : []

  if (isV2(msg)) {
    const ctx = { row: 0, select: 0 }
    const out: string[] = []
    for (const p of msg.parts) {
      if (p.type === "container") {
        out.push("{container}")
        if (clean(p.color)) out.push(`{color: ${p.color}}`)
        if (p.spoiler) out.push("{spoiler}")
        for (const c of p.children) out.push(...child(c, ctx))
        out.push("{/container}")
      } else if (p.type !== "embed" && p.type !== "button") out.push(...child(p, ctx))
    }
    return out
  }

  const embeds = msg.parts.filter((p): p is Embed => p.type === "embed")
  const buttons = msg.parts.filter(p => p.type === "button").map(p => (p as { button: Btn }).button)
  const out: string[] = []
  if (!embeds.length) out.push("{embed}", ...(clean(msg.content) ? [`$v{message: ${msg.content}}`] : []))
  embeds.forEach((e, i) => out.push(...embed(e, i === 0 ? msg.content : undefined)))
  for (const b of buttons) out.push(`$v{button: ${btn(b)}}`)
  return out
}

export const toScript = (msg: Message) => scriptLines(msg).join("")

/* ───────────── leer ───────────── */

interface Token {
  name: string
  value: string | null
}

export function tokenize(src: string): Token[] {
  const out: Token[] = []
  let i = 0
  let text = ""
  const pushText = () => {
    if (text.trim()) out.push({ name: "#text", value: text.trim() })
    text = ""
  }
  while (i < src.length) {
    if (src.startsWith("$v{", i)) {
      i += 2
      continue
    }
    if (src[i] === "{") {
      const m = /^\{(\/?[a-z_]+\d*)\s*(:|\})/.exec(src.slice(i, i + 40))
      if (m) {
        pushText()
        if (m[2] === "}") {
          out.push({ name: m[1], value: null })
          i += m[0].length
          continue
        }
        let j = i + m[0].length
        let depth = 1
        while (j < src.length && depth) {
          if (src[j] === "{") depth++
          else if (src[j] === "}") depth--
          if (depth) j++
        }
        out.push({ name: m[1], value: src.slice(i + m[0].length, j).replace(/^ /, "").replace(/↵/g, "\n") })
        i = j + 1
        continue
      }
    }
    text += src[i++]
  }
  pushText()
  return out
}

const split = (v: string | null) => String(v ?? "").split(/\s*&&\s*/).map(x => x.trim())
const STYLES: Record<string, BtnStyle> = {
  blurple: "blurple", primary: "blurple", blue: "blurple",
  gray: "gray", grey: "gray", secondary: "gray",
  green: "green", success: "green",
  red: "red", danger: "red",
  link: "link",
}
const isUrl = (v: string) => /^https?:\/\//.test(v) || /^\{[a-z_.]+\}$/.test(v)

function parseBtn(value: string | null): Btn {
  let p = split(value)
  const style = STYLES[(p.shift() || "gray").toLowerCase()] ?? "gray"
  if (p[0] === "row") p = p.slice(2)
  const b: Btn = { id: uid(), style, label: p.shift() || "" }
  for (const raw of p) {
    if (!raw) continue
    if (/^reply\s*:/i.test(raw)) b.reply = raw.replace(/^reply\s*:\s*/i, "")
    else if (/^https?:\/\//.test(raw)) (b.url = raw), (b.style = "link")
    else if (raw === "disabled") b.disabled = true
    else if (raw !== "enabled") b.emoji = raw
  }
  return b
}

/** ¿Parece un script de bleed? */
export const isBleedScript = (src: string) =>
  src.includes("$v{") || (/\{(embed|message|content|title|description|image|thumbnail|button|select\d*|option|separator|color|field|author|footer)\s*[:}]/.test(src) && !/\{\/(content|text|section|embed)\}/.test(src))

export function fromScript(src: string): Message {
  src = String(src || "").trim()
  if (!src) return { content: "", parts: [] }
  if (!isBleedScript(src)) {
    if (/\{(content|container|text|section|gallery|buttons|embed)[\s}]/.test(src)) return fromLegacy(src)
    return { content: src, parts: [] }
  }

  const tokens = tokenize(src)
  const v2 = tokens.some(t => ["container", "content", "separator", "select", "option", "accessory"].includes(t.name) || /^(button|select)\d+$/.test(t.name)) && !tokens.some(t => t.name === "embed")

  if (!v2) {
    const msg: Message = { content: "", parts: [] }
    let e: Embed | null = null
    const cur = () => (e ??= { id: uid(), type: "embed", fields: [] })
    const flush = () => {
      if (e && (e.title || e.description || e.author || e.footer || e.fields.length || e.image || e.thumbnail)) msg.parts.push(e)
      e = null
    }
    const buttons: Btn[] = []
    for (const { name, value } of tokens) {
      const p = split(value)
      switch (name) {
        case "embed":
          flush()
          break
        case "message":
        case "#text":
          msg.content = value ?? ""
          break
        case "color":
          cur().color = value ?? undefined
          break
        case "author":
          cur().author = { name: p[0], icon: p[1] || undefined, url: p[2] || undefined }
          break
        case "title":
          cur().title = value ?? ""
          break
        case "url":
          cur().url = value ?? ""
          break
        case "description":
          cur().description = value ?? ""
          break
        case "field":
          cur().fields.push({ id: uid(), name: p[0] || "", value: p[1] || "", inline: p[2] === "inline" })
          break
        case "thumbnail":
          cur().thumbnail = value ?? ""
          break
        case "image":
          cur().image = value ?? ""
          break
        case "footer":
          cur().footer = { text: p[0] || "", icon: p[1] || undefined }
          break
        case "timestamp":
          cur().timestamp = true
          break
        case "button":
          buttons.push(parseBtn(value))
          break
      }
    }
    flush()
    for (const b of buttons) msg.parts.push({ id: uid(), type: "button", button: b })
    return msg
  }

  const msg: Message = { content: "", parts: [] }
  let box: Container | null = null
  let row: Extract<Child, { type: "buttons" }> | null = null
  let select: Extract<Child, { type: "select" }> | null = null
  let last: Extract<Child, { type: "text" | "section" }> | null = null
  const push = (c: Child) => (box ? box.children.push(c) : msg.parts.push(c))

  for (const { name, value } of tokens) {
    if (name === "container") {
      box = { id: uid(), type: "container", children: [] }
      msg.parts.push(box)
      row = select = last = null
      continue
    }
    if (name === "/container") {
      box = row = select = last = null
      continue
    }
    if (name === "color" && box) {
      box.color = value ?? undefined
      continue
    }
    if (name === "spoiler" && box) {
      box.spoiler = true
      continue
    }
    if (name === "content" || name === "message" || name === "#text") {
      last = { id: uid(), type: "text", content: value ?? "" }
      push(last)
      row = select = null
      continue
    }
    if (name === "thumbnail") {
      if (last) Object.assign(last, { type: "section", thumbnail: split(value)[0] || "" })
      continue
    }
    if (name === "accessory") {
      if (last) Object.assign(last, { type: "section", button: parseBtn(value) })
      continue
    }
    last = null
    if (name === "image" || name === "gallery") {
      push({ id: uid(), type: "gallery", items: split(value).map(url => ({ id: uid(), url })) })
      row = select = null
    } else if (name === "separator") {
      const p = split(value)
      push({ id: uid(), type: "separator", spacing: p.includes("large") ? "large" : "small", divider: !p.includes("invisible") })
      row = select = null
    } else if (/^button\d*$/.test(name) && value === null) {
      row = { id: uid(), type: "buttons", buttons: [] }
      push(row)
      select = null
    } else if (name === "button") {
      if (!row || row.buttons.length >= 5) {
        row = { id: uid(), type: "buttons", buttons: [] }
        push(row)
      }
      row.buttons.push(parseBtn(value))
    } else if (name === "select") {
      const p = split(value)
      select = { id: uid(), type: "select", placeholder: p[1] || "", min: Number(p[2]) || 1, max: Number(p[3]) || 1, disabled: p[4] === "disabled", options: [] }
      push(select)
      row = null
    } else if (name === "option" && select) {
      const p = split(value).slice(1)
      let reply: string | undefined
      const rest = p.filter(x => (/^reply\s*:/i.test(x) ? ((reply = x.replace(/^reply\s*:\s*/i, "")), false) : true))
      const o: Opt = { id: uid(), label: rest[0] || "Option", description: rest[1] || undefined, emoji: rest[2] || undefined, reply }
      select.options.push(o)
    }
  }
  return msg
}

/* ───────────── utilidades ───────────── */

/** Caracteres "visibles" (texto que Discord cuenta). */
export function charCount(msg: Message) {
  let n = msg.content.length
  const btn = (b?: Btn) => (b ? b.label.length : 0)
  const count = (c: Child) => {
    if (c.type === "text") n += c.content.length
    if (c.type === "section") n += c.content.length + btn(c.button)
    if (c.type === "buttons") c.buttons.forEach(b => (n += btn(b)))
    if (c.type === "select") c.options.forEach(o => (n += o.label.length + (o.description?.length ?? 0)))
  }
  for (const p of msg.parts) {
    if (p.type === "container") p.children.forEach(count)
    else if (p.type === "embed")
      n += (p.title?.length ?? 0) + (p.description?.length ?? 0) + (p.author?.name.length ?? 0) + (p.footer?.text.length ?? 0) + p.fields.reduce((a, f) => a + f.name.length + f.value.length, 0)
    else if (p.type === "button") n += btn(p.button)
    else count(p)
  }
  return n
}

export interface Problem {
  id: string
  text: string
}

/** Lo que Discord rechazaría (se muestra en rojo en el esquema). */
export function problems(msg: Message): Problem[] {
  const out: Problem[] = []
  const linkOk = (v?: string) => !!v && isUrl(v.trim())
  const checkBtn = (id: string, b: Btn) => {
    if (!b.label.trim() && !b.emoji) out.push({ id, text: "Give the button a label or an emoji" })
    if (b.style === "link" && !linkOk(b.url)) out.push({ id, text: "Give the button a link" })
  }
  const checkChild = (c: Child) => {
    if (c.type === "text" && !c.content.trim()) out.push({ id: c.id, text: "Is empty" })
    if (c.type === "section") {
      if (!c.content.trim()) out.push({ id: c.id, text: "Is empty" })
      if (c.button) checkBtn(c.id, c.button)
      else if (!linkOk(c.thumbnail)) out.push({ id: c.id, text: "Give the image's link" })
    }
    if (c.type === "gallery" && !c.items.some(i => linkOk(i.url))) out.push({ id: c.id, text: "Give at least one link" })
    if (c.type === "buttons") {
      if (!c.buttons.length) out.push({ id: c.id, text: "Add a button" })
      c.buttons.forEach(b => checkBtn(c.id, b))
    }
    if (c.type === "select" && !c.options.length) out.push({ id: c.id, text: "Add an option" })
  }
  for (const p of msg.parts) {
    if (p.type === "container") {
      if (!p.children.length) out.push({ id: p.id, text: "Is empty" })
      p.children.forEach(checkChild)
    } else if (p.type === "embed") {
      if (!(p.title || p.description || p.author?.name || p.footer?.text || p.fields.length || p.image || p.thumbnail)) out.push({ id: p.id, text: "Is empty" })
      if (p.image && !linkOk(p.image)) out.push({ id: p.id, text: "The image needs a link" })
      if (p.thumbnail && !linkOk(p.thumbnail)) out.push({ id: p.id, text: "The thumbnail needs a link" })
    } else if (p.type === "button") checkBtn(p.id, p.button)
    else checkChild(p)
  }
  return out
}

/* Enlace para compartir: script comprimido en el hash (#s=...). */
async function pipe(data: Uint8Array, stream: CompressionStream | DecompressionStream) {
  const res = new Response(new Blob([new Uint8Array(data)]).stream().pipeThrough(stream))
  return new Uint8Array(await res.arrayBuffer())
}
const b64 = (u: Uint8Array) => btoa(String.fromCharCode(...u)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
const unb64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0))

export async function encodeShare(msg: Message) {
  return b64(await pipe(new TextEncoder().encode(toScript(msg)), new CompressionStream("deflate-raw")))
}

export async function decodeShare(hash: string): Promise<Message | null> {
  try {
    return fromScript(new TextDecoder().decode(await pipe(unb64(hash), new DecompressionStream("deflate-raw"))))
  } catch {
    return null
  }
}

export type { Part }
