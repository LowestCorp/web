/** Lector del formato viejo de lowest ({container color=..}{text}..{/text}{/container}). Solo para importar. */
import { Btn, Child, Message, uid } from "./types"

const BLOCK = ["content", "container", "text", "section", "gallery", "buttons", "embed", "title", "description", "author", "footer", "field"]
const VOID = ["separator", "media", "button", "timestamp", "thumbnail", "image"]
const TAGS = new Set([...BLOCK, ...VOID])

/* ───────────── leer ───────────── */

interface Node {
  tag: string
  attrs: Record<string, string | true>
  children: (Node | string)[]
}

function parseAttrs(raw: string) {
  const out: Record<string, string | true> = {}
  const re = /([\w.]+)(?:=(?:"([^"]*)"|(\{[^}]*\}|[^\s}]+)))?/g
  let m
  while ((m = re.exec(raw))) out[m[1]] = m[2] ?? m[3] ?? true
  return out
}

/** Convierte el texto en un árbol de etiquetas. Lo que no es etiqueta queda como texto. */
export function parseTree(src: string): Node {
  const root: Node = { tag: "root", attrs: {}, children: [] }
  const stack: Node[] = [root]
  let i = 0
  let text = ""

  const flush = () => {
    if (text) stack[stack.length - 1].children.push(text)
    text = ""
  }

  while (i < src.length) {
    if (src[i] === "{") {
      const m = /^\{(\/?)([a-z]+)((?:\s+[\w.]+(?:=(?:"[^"]*"|\{[^}]*\}|[^\s}]+))?)*)\s*\}/.exec(src.slice(i))
      if (m && TAGS.has(m[2])) {
        const [whole, closing, tag, rawAttrs] = m
        flush()
        if (closing) {
          // Cerrar hasta encontrar la etiqueta (tolerante con scripts mal cerrados).
          const idx = stack.map(n => n.tag).lastIndexOf(tag)
          if (idx > 0) stack.length = idx
        } else {
          const node: Node = { tag, attrs: parseAttrs(rawAttrs), children: [] }
          stack[stack.length - 1].children.push(node)
          if (BLOCK.includes(tag)) stack.push(node)
        }
        i += whole.length
        continue
      }
    }
    text += src[i++]
  }
  flush()
  return root
}

const textOf = (n: Node): string => n.children.map(c => (typeof c === "string" ? c : `{${c.tag}}${textOf(c)}{/${c.tag}}`)).join("")
const trim = (s: string) => s.replace(/^\s*\n/, "").replace(/\n\s*$/, "")
const str = (v: string | true | undefined) => (typeof v === "string" ? v : undefined)

function linkButton(n: Node, prefix = ""): Btn | undefined {
  const label = str(n.attrs[`${prefix}label`])
  const url = str(n.attrs[`${prefix}url`])
  if (!label && !url) return undefined
  return { id: uid(), style: "link", label: label || "Link", url: url || "", emoji: str(n.attrs[`${prefix}emoji`]) }
}

function toChild(n: Node): Child | null {
  switch (n.tag) {
    case "text":
      return { id: uid(), type: "text", content: trim(textOf(n)) }
    case "section":
      return {
        id: uid(),
        type: "section",
        content: trim(textOf(n)),
        ...(str(n.attrs.thumbnail) ? { thumbnail: str(n.attrs.thumbnail) } : { button: linkButton(n, "button.") }),
      }
    case "gallery":
      return {
        id: uid(),
        type: "gallery",
        items: n.children
          .filter((c): c is Node => typeof c !== "string" && c.tag === "media")
          .map(c => ({ id: uid(), url: str(c.attrs.url) || "" })),
      }
    case "separator":
      return { id: uid(), type: "separator", divider: !("invisible" in n.attrs), spacing: "large" in n.attrs ? "large" : "small" }
    case "buttons":
      return {
        id: uid(),
        type: "buttons",
        buttons: n.children
          .filter((c): c is Node => typeof c !== "string" && c.tag === "button")
          .map(c => linkButton(c)!)
          .filter(Boolean),
      }
    default:
      return null
  }
}

export function fromScript(src: string): Message {
  const root = parseTree(src)
  const msg: Message = { content: "", parts: [] }
  let loose = ""

  for (const n of root.children) {
    if (typeof n === "string") {
      loose += n
      continue
    }
    if (n.tag === "content") msg.content = trim(textOf(n))
    else if (n.tag === "container") {
      msg.parts.push({
        id: uid(),
        type: "container",
        color: str(n.attrs.color),
        children: n.children.filter((c): c is Node => typeof c !== "string").map(toChild).filter(Boolean) as Child[],
      })
    } else if (n.tag === "embed") {
      const get = (tag: string) => n.children.find((c): c is Node => typeof c !== "string" && c.tag === tag)
      const author = get("author")
      const footer = get("footer")
      msg.parts.push({
        id: uid(),
        type: "embed",
        color: str(n.attrs.color),
        url: str(n.attrs.url),
        title: get("title") ? trim(textOf(get("title")!)) : undefined,
        description: get("description") ? trim(textOf(get("description")!)) : undefined,
        author: author ? { name: trim(textOf(author)), icon: str(author.attrs.icon), url: str(author.attrs.url) } : undefined,
        footer: footer ? { text: trim(textOf(footer)), icon: str(footer.attrs.icon) } : undefined,
        thumbnail: str(get("thumbnail")?.attrs.url),
        image: str(get("image")?.attrs.url),
        timestamp: Boolean(get("timestamp")),
        fields: n.children
          .filter((c): c is Node => typeof c !== "string" && c.tag === "field")
          .map(f => {
            const [name, ...rest] = textOf(f).split("||")
            return { id: uid(), name: name.trim(), value: rest.join("||").trim(), inline: f.attrs.inline === true }
          }),
      })
    } else {
      const c = toChild(n)
      if (c) msg.parts.push(c)
    }
  }

  // Texto suelto sin etiquetas = contenido del mensaje.
  if (!msg.content && loose.trim()) msg.content = loose.trim()
  if (msg.content && msg.parts.some(p => p.type !== "embed")) {
    msg.parts.unshift({ id: uid(), type: "text", content: msg.content })
    msg.content = ""
  }
  return msg
}

