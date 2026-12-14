/**
 * Formato de script de lowest (lo entiende el bot con ,createembed, ,welcome, ,goodbye y ,boost).
 *
 *   {content}Welcome {user.mention}!{/content}
 *   {container color=#7c5cbf}
 *     {section thumbnail={user.avatar}}### {guild.name}
 *     You made it, **{user.display_name}**{/section}
 *     {separator}
 *     {gallery}{media url=https://...}{/gallery}
 *     {buttons}{button label="Rules" url=https://...}{/buttons}
 *   {/container}
 *   {embed color=#7c5cbf}{title}Hi{/title}{field inline}Name || Value{/field}{/embed}
 *
 * Las variables ({user.mention}...) llevan punto, así que nunca chocan con las etiquetas.
 */
import { Child, LinkButton, Message, Part, uid } from "./types"

const BLOCK = ["content", "container", "text", "section", "gallery", "buttons", "embed", "title", "description", "author", "footer", "field"]
const VOID = ["separator", "media", "button", "timestamp", "thumbnail", "image"]
const TAGS = new Set([...BLOCK, ...VOID])

/* ───────────── generar ───────────── */

const q = (v: string) => (/^[^\s"{}]+$/.test(v) ? v : `"${v.replace(/"/g, "'")}"`)
const attrs = (o: Record<string, string | boolean | undefined>) =>
  Object.entries(o)
    .filter(([, v]) => v !== undefined && v !== "" && v !== false)
    .map(([k, v]) => (v === true ? ` ${k}` : ` ${k}=${q(String(v))}`))
    .join("")

const button = (b: LinkButton) => `{button${attrs({ label: b.label, url: b.url, emoji: b.emoji })}}`

function child(c: Child, pad: string): string {
  switch (c.type) {
    case "text":
      return `${pad}{text}${c.content}{/text}`
    case "section":
      return `${pad}{section${attrs({
        thumbnail: c.thumbnail,
        "button.label": c.button?.label,
        "button.url": c.button?.url,
        "button.emoji": c.button?.emoji,
      })}}${c.content}{/section}`
    case "gallery":
      return `${pad}{gallery}${c.items.map(m => `{media${attrs({ url: m.url, spoiler: m.spoiler })}}`).join("")}{/gallery}`
    case "separator":
      return `${pad}{separator${c.spacing === "large" ? " large" : ""}${c.divider ? "" : " invisible"}}`
    case "buttons":
      return `${pad}{buttons}${c.buttons.map(button).join("")}{/buttons}`
  }
}

export function toScript(msg: Message): string {
  const out: string[] = []
  if (msg.content.trim()) out.push(`{content}${msg.content}{/content}`)
  for (const p of msg.parts) {
    if (p.type === "container") {
      out.push(`{container${attrs({ color: p.color })}}`)
      for (const c of p.children) out.push(child(c, "  "))
      out.push("{/container}")
    } else if (p.type === "embed") {
      const lines = [`{embed${attrs({ color: p.color, url: p.url })}}`]
      if (p.author?.name) lines.push(`  {author${attrs({ icon: p.author.icon, url: p.author.url })}}${p.author.name}{/author}`)
      if (p.title) lines.push(`  {title}${p.title}{/title}`)
      if (p.description) lines.push(`  {description}${p.description}{/description}`)
      for (const f of p.fields) lines.push(`  {field${f.inline ? " inline" : ""}}${f.name} || ${f.value}{/field}`)
      if (p.thumbnail) lines.push(`  {thumbnail url=${q(p.thumbnail)}}`)
      if (p.image) lines.push(`  {image url=${q(p.image)}}`)
      if (p.footer?.text) lines.push(`  {footer${attrs({ icon: p.footer.icon })}}${p.footer.text}{/footer}`)
      if (p.timestamp) lines.push("  {timestamp}")
      lines.push("{/embed}")
      out.push(lines.join("\n"))
    } else {
      out.push(child(p, ""))
    }
  }
  return out.join("\n")
}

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

function linkButton(n: Node, prefix = ""): LinkButton | undefined {
  const label = str(n.attrs[`${prefix}label`])
  const url = str(n.attrs[`${prefix}url`])
  if (!label && !url) return undefined
  return { label: label || "Link", url: url || "", emoji: str(n.attrs[`${prefix}emoji`]) }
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
        thumbnail: str(n.attrs.thumbnail),
        button: linkButton(n, "button."),
      }
    case "gallery":
      return {
        id: uid(),
        type: "gallery",
        items: n.children
          .filter((c): c is Node => typeof c !== "string" && c.tag === "media")
          .map(c => ({ url: str(c.attrs.url) || "", spoiler: c.attrs.spoiler === true })),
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
            return { name: name.trim(), value: rest.join("||").trim(), inline: f.attrs.inline === true }
          }),
      })
    } else {
      const c = toChild(n)
      if (c) msg.parts.push(c)
    }
  }

  // Texto suelto sin etiquetas = contenido del mensaje.
  if (!msg.content && loose.trim()) msg.content = loose.trim()
  return msg
}

/* ───────────── problemas ───────────── */

export function problems(msg: Message): string[] {
  const out: string[] = []
  const hasEmbed = msg.parts.some(p => p.type === "embed")
  const hasV2 = msg.parts.some(p => p.type !== "embed")
  if (hasEmbed && hasV2) out.push("Embeds can't be mixed with Components V2 parts in one message")
  if (hasV2 && msg.content.trim()) out.push("Message text is ignored with Components V2 — use a Text part instead")
  if (!msg.content.trim() && !msg.parts.length) out.push("The message is empty")
  if (msg.parts.filter(p => p.type === "embed").length > 10) out.push("A message can have at most 10 embeds")
  const walk = (cs: Child[], where: string) =>
    cs.forEach(c => {
      if ((c.type === "text" || c.type === "section") && !c.content.trim()) out.push(`${where}: a ${c.type} is empty`)
      if (c.type === "gallery" && !c.items.some(i => i.url)) out.push(`${where}: a gallery has no images`)
      if (c.type === "buttons" && c.buttons.some(b => !b.url)) out.push(`${where}: a button is missing its link`)
      if (c.type === "buttons" && c.buttons.length > 5) out.push(`${where}: a row can have at most 5 buttons`)
    })
  msg.parts.forEach((p, i) => {
    if (p.type === "container") {
      if (!p.children.length) out.push(`Container ${i + 1} is empty`)
      walk(p.children, `Container ${i + 1}`)
    } else if (p.type !== "embed") walk([p], "Message")
  })
  return out
}

export function charCount(msg: Message): number {
  let n = msg.content.length
  const c = (x: Child) => (x.type === "text" || x.type === "section" ? x.content.length : 0)
  for (const p of msg.parts) {
    if (p.type === "container") n += p.children.reduce((a, x) => a + c(x), 0)
    else if (p.type === "embed") n += (p.title?.length || 0) + (p.description?.length || 0) + p.fields.reduce((a, f) => a + f.name.length + f.value.length, 0)
    else n += c(p as Child)
  }
  return n
}

/* ───────────── compartir ───────────── */

export async function encodeShare(msg: Message): Promise<string> {
  const bytes = new TextEncoder().encode(toScript(msg))
  const cs = new CompressionStream("deflate-raw")
  const buf = await new Response(new Blob([bytes]).stream().pipeThrough(cs)).arrayBuffer()
  return btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

export async function decodeShare(code: string): Promise<Message | null> {
  try {
    const bin = atob(code.replace(/-/g, "+").replace(/_/g, "/"))
    const bytes = Uint8Array.from(bin, c => c.charCodeAt(0))
    const ds = new DecompressionStream("deflate-raw")
    const text = await new Response(new Blob([bytes]).stream().pipeThrough(ds)).text()
    return fromScript(text)
  } catch {
    return null
  }
}
