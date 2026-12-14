"use client"

import Image from "next/image"
import { ExternalLink } from "lucide-react"
import { Child, Message, Part } from "@/lib/builder/types"
import { preview } from "@/lib/builder/variables"
import { Markdown } from "./markdown"
import { cn } from "@/lib/utils"

const img = (url?: string) => (url ? preview(url) : "")

export function ChildView({ c }: { c: Child }) {
  switch (c.type) {
    case "text":
      return <Markdown text={c.content || " "} />
    case "section":
      return (
        <div className="flex items-start justify-between gap-3">
          <Markdown text={c.content || " "} className="min-w-0 flex-1" />
          {c.thumbnail ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img(c.thumbnail)} alt="" className="h-[85px] w-[85px] shrink-0 rounded-lg object-cover" />
          ) : c.button ? (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#4e5058] px-3 py-1.5 text-[13px] font-medium">
              {c.button.emoji} {c.button.label} <ExternalLink className="h-3 w-3 opacity-60" />
            </span>
          ) : null}
        </div>
      )
    case "gallery": {
      const items = c.items.filter(i => i.url)
      return (
        <div className={cn("grid gap-1 overflow-hidden rounded-lg", items.length > 1 ? "grid-cols-2" : "grid-cols-1")}>
          {items.map((it, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={i} src={img(it.url)} alt="" className={cn("max-h-[300px] w-full object-cover", it.spoiler && "blur-xl")} />
          ))}
          {!items.length && <div className="grid h-24 place-items-center rounded-lg bg-black/20 text-xs text-white/30">No images</div>}
        </div>
      )
    }
    case "separator":
      return <div className={cn(c.spacing === "large" ? "my-3" : "my-1", c.divider ? "h-px bg-[#3f4147]" : "h-0")} />
    case "buttons":
      return (
        <div className="flex flex-wrap gap-2">
          {c.buttons.map((b, i) => (
            <span key={i} className="inline-flex items-center gap-1.5 rounded-md bg-[#4e5058] px-4 py-1.5 text-[13.5px] font-medium">
              {b.emoji} {b.label || "Button"} <ExternalLink className="h-3 w-3 opacity-60" />
            </span>
          ))}
        </div>
      )
  }
}

export function PartView({ p }: { p: Part }) {
  if (p.type === "container") {
    return (
      <div className="max-w-[520px] space-y-2 rounded-lg border border-[#3f4147]/60 bg-[#393a41] p-4" style={{ borderLeft: p.color ? `4px solid ${p.color}` : undefined }}>
        {p.children.map(c => (
          <ChildView key={c.id} c={c} />
        ))}
      </div>
    )
  }
  if (p.type === "embed") {
    return (
      <div className="grid max-w-[520px] grid-cols-[1fr_auto] gap-x-3 rounded-[4px] border-l-4 bg-[#2b2d31] p-3 pr-4" style={{ borderLeftColor: p.color || "#1e1f22" }}>
        <div className="min-w-0 space-y-1.5">
          {p.author?.name && (
            <div className="flex items-center gap-2 text-[13px] font-semibold">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {p.author.icon && <img src={img(p.author.icon)} alt="" className="h-6 w-6 rounded-full" />}
              {preview(p.author.name)}
            </div>
          )}
          {p.title && <div className={cn("font-semibold", p.url ? "text-[#00a8fc]" : "text-white")}>{preview(p.title)}</div>}
          {p.description && <Markdown text={p.description} className="text-[14px]" />}
          {p.fields.length > 0 && (
            <div className="grid grid-cols-3 gap-2 pt-1">
              {p.fields.map((f, i) => (
                <div key={i} className={f.inline ? "col-span-1" : "col-span-3"}>
                  <div className="text-[13px] font-semibold">{preview(f.name)}</div>
                  <Markdown text={f.value} className="text-[13.5px]" />
                </div>
              ))}
            </div>
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {p.image && <img src={img(p.image)} alt="" className="mt-2 max-h-[300px] rounded-md" />}
          {(p.footer?.text || p.timestamp) && (
            <div className="flex items-center gap-2 pt-1 text-[12px] text-[#b5bac1]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {p.footer?.icon && <img src={img(p.footer.icon)} alt="" className="h-5 w-5 rounded-full" />}
              {p.footer?.text && preview(p.footer.text)}
              {p.footer?.text && p.timestamp && " • "}
              {p.timestamp && "Today at 12:00 PM"}
            </div>
          )}
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {p.thumbnail && <img src={img(p.thumbnail)} alt="" className="h-20 w-20 rounded-md object-cover" />}
      </div>
    )
  }
  return <ChildView c={p} />
}

/** Mensaje de Discord completo (avatar, nombre, APP) para vistas previas de solo lectura. */
export function MessagePreview({ msg, className }: { msg: Message; className?: string }) {
  return (
    <div className={cn("flex gap-3 font-sans text-[15px] leading-[1.375] text-[#dbdee1]", className)}>
      <Image src="/lowest.png" alt="" width={40} height={40} className="h-10 w-10 shrink-0 rounded-full bg-brand-900" />
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex items-center gap-1.5">
          <span className="font-medium text-white">lowest</span>
          <span className="rounded bg-[#5865f2] px-1 text-[10px] font-semibold leading-[15px] text-white">APP</span>
          <span className="text-xs text-[#949ba4]">Today at 12:00 PM</span>
        </div>
        {msg.content && <Markdown text={msg.content} />}
        {msg.parts.map(p => (
          <PartView key={p.id} p={p} />
        ))}
      </div>
    </div>
  )
}
