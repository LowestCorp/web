"use client"

import { Fragment } from "react"
import { ALL_VARIABLES } from "@/lib/builder/variables"
import { useMessages } from "@/components/site/locale"
import { builderMessages } from "@/lib/i18n/areas/builder"
import { builderDataMessages } from "@/lib/i18n/areas/builder-data"

/** Markdown de Discord (lo justo para la vista previa) con variables resaltadas. */
interface Words {
  channel: string
  mention: string
  describe: (key: string) => string
}

function inline(text: string, words: Words, key = 0): React.ReactNode[] {
  const out: React.ReactNode[] = []
  const re = /(\{(?:[a-z_]+\.[a-z_]+|user|level)\})|(\*\*\*[^*]+\*\*\*)|(\*\*[^*]+\*\*)|(__[^_]+__)|(\*[^*\n]+\*|_[^_\n]+_)|(~~[^~]+~~)|(`[^`]+`)|(\[[^\]]+\]\([^)]+\))|(\|\|[^|]+\|\|)|(<[@#][!&]?\d+>)|(https?:\/\/\S+)/g
  let last = 0
  let m: RegExpExecArray | null
  let i = 0
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index))
    const t = m[0]
    const k = `${key}-${i++}`
    if (m[1]) {
      const v = ALL_VARIABLES.find(x => `{${x.key}}` === t)
      out.push(
        <span key={k} className="rounded bg-brand-500/25 px-1 text-brand-100" title={v && words.describe(v.key)}>
          {v && /mention|owner|display_name|^\{user\.name|^\{guild\.name|count/.test(t) ? v.example : t}
        </span>,
      )
    } else if (m[2]) out.push(<strong key={k}><em>{inline(t.slice(3, -3), words, i)}</em></strong>)
    else if (m[3]) out.push(<strong key={k} className="font-semibold text-white">{inline(t.slice(2, -2), words, i)}</strong>)
    else if (m[4]) out.push(<u key={k}>{inline(t.slice(2, -2), words, i)}</u>)
    else if (m[5]) out.push(<em key={k}>{inline(t.slice(1, -1), words, i)}</em>)
    else if (m[6]) out.push(<s key={k}>{inline(t.slice(2, -2), words, i)}</s>)
    else if (m[7]) out.push(<code key={k} className="rounded bg-black/40 px-1 py-0.5 font-mono text-[0.85em]">{t.slice(1, -1)}</code>)
    else if (m[8]) {
      const [, label, href] = /\[([^\]]+)\]\(([^)]+)\)/.exec(t)!
      out.push(<span key={k} className="text-[#00a8fc] hover:underline">{label}</span>)
      void href
    } else if (m[9]) out.push(<span key={k} className="rounded bg-[#1e1f22] px-0.5 text-transparent hover:text-white">{t.slice(2, -2)}</span>)
    else if (m[10]) out.push(<span key={k} className="rounded bg-[#5865f2]/30 px-0.5 text-[#c9cdfb]">{t.startsWith("<#") ? words.channel : words.mention}</span>)
    else if (m[11]) out.push(<span key={k} className="text-[#00a8fc]">{t}</span>)
    last = m.index + t.length
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

export function Markdown({ text, className }: { text: string; className?: string }) {
  const tr = useMessages(builderMessages)
  const td = useMessages(builderDataMessages)
  const words: Words = { channel: tr("md.channel"), mention: tr("md.mention"), describe: k => td(`var.${k}`) }
  const lines = text.split("\n")
  const blocks: React.ReactNode[] = []
  let inCode = false
  let code: string[] = []

  lines.forEach((line, i) => {
    if (line.trim().startsWith("```")) {
      if (inCode) {
        blocks.push(
          <pre key={i} className="my-1 overflow-x-auto rounded-md border border-black/30 bg-[#2b2d31] p-2 font-mono text-[12.5px]">
            {code.join("\n")}
          </pre>,
        )
        code = []
      }
      inCode = !inCode
      return
    }
    if (inCode) return code.push(line)

    let m
    if ((m = /^(#{1,3})\s+(.*)$/.exec(line))) {
      const size = m[1].length === 1 ? "text-[22px]" : m[1].length === 2 ? "text-[19px]" : "text-[16px]"
      blocks.push(<div key={i} className={`${size} my-0.5 font-bold leading-snug text-white`}>{inline(m[2], words, i)}</div>)
    } else if ((m = /^-#\s+(.*)$/.exec(line))) {
      blocks.push(<div key={i} className="text-[12px] text-[#949ba4]">{inline(m[1], words, i)}</div>)
    } else if ((m = /^>\s?(.*)$/.exec(line))) {
      blocks.push(
        <div key={i} className="border-l-4 border-[#4e5058] pl-3">
          {inline(m[1], words, i)}
        </div>,
      )
    } else if ((m = /^\s*[-*]\s+(.*)$/.exec(line))) {
      blocks.push(
        <div key={i} className="flex gap-2 pl-1">
          <span>•</span>
          <span>{inline(m[1], words, i)}</span>
        </div>,
      )
    } else if (!line.trim()) {
      blocks.push(<div key={i} className="h-[1.2em]" />)
    } else {
      blocks.push(<div key={i}>{inline(line, words, i)}</div>)
    }
  })

  return <div className={className}>{blocks.map((b, i) => <Fragment key={i}>{b}</Fragment>)}</div>
}
