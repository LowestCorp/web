"use client"

import { ChevronDown, ExternalLink } from "lucide-react"
import { Btn, Child, Message, Part } from "@/lib/builder/types"
import { preview } from "@/lib/builder/variables"
import { Markdown } from "./markdown"
import { cn } from "@/lib/utils"
import { BotAvatar, useSite } from "@/components/site/settings"
import { useMessages } from "@/components/site/locale"
import { builderMessages } from "@/lib/i18n/areas/builder"

const img = (url?: string) => (url ? preview(url) : "")

export const BUTTON_STYLES: Record<Btn["style"], string> = {
  blurple: "bg-[#5865f2] hover:bg-[#4752c4] text-white",
  gray: "bg-[#4e5058] hover:bg-[#6d6f78] text-white",
  green: "bg-[#248046] hover:bg-[#1a6334] text-white",
  red: "bg-[#da373c] hover:bg-[#a12828] text-white",
  link: "bg-[#4e5058] hover:bg-[#6d6f78] text-white",
}

export function ButtonView({ b }: { b: Btn }) {
  return (
    <span className={cn("inline-flex h-8 items-center gap-1.5 rounded-[8px] px-4 text-[14px] font-medium", BUTTON_STYLES[b.style], b.disabled && "opacity-50")}>
      {b.emoji && <span>{b.emoji}</span>}
      {b.label && preview(b.label)}
      {b.style === "link" && <ExternalLink className="h-3.5 w-3.5 opacity-80" />}
    </span>
  )
}

export function ChildView({ c }: { c: Child }) {
  const tr = useMessages(builderMessages)
  switch (c.type) {
    case "text":
      return <Markdown text={c.content || " "} />
    case "section":
      return (
        <div className="flex items-start justify-between gap-3">
          <Markdown text={c.content || " "} className="min-w-0 flex-1" />
          {c.button ? (
            <ButtonView b={c.button} />
          ) : c.thumbnail ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img(c.thumbnail)} alt="" className="h-[85px] w-[85px] shrink-0 rounded-lg object-cover" />
          ) : null}
        </div>
      )
    case "gallery": {
      const items = c.items.filter(i => i.url)
      return (
        <div className={cn("grid max-w-[520px] gap-1 overflow-hidden rounded-lg", items.length > 1 ? "grid-cols-2" : "grid-cols-1")}>
          {items.map(it => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={it.id} src={img(it.url)} alt="" className="max-h-[300px] w-full object-cover" />
          ))}
        </div>
      )
    }
    case "separator":
      return <div className={cn(c.spacing === "large" ? "my-3" : "my-1", c.divider ? "h-px bg-[#3f4147]" : "h-0")} />
    case "buttons":
      return (
        <div className="flex flex-wrap gap-2">
          {c.buttons.map(b => (
            <ButtonView key={b.id} b={b} />
          ))}
        </div>
      )
    case "select":
      return (
        <div className="flex h-10 max-w-[400px] items-center justify-between rounded-[8px] border border-[#1e1f22] bg-[#1e1f22]/60 px-3 text-[14px] text-[#949ba4]">
          {c.placeholder ? preview(c.placeholder) : tr("select.make")}
          <ChevronDown className="h-4 w-4" />
        </div>
      )
  }
}

export function PartView({ p }: { p: Part }) {
  const tr = useMessages(builderMessages)
  if (p.type === "container") {
    return (
      <div className="max-w-[520px] space-y-2 rounded-lg border border-[#3f4147]/60 bg-[#393a41] p-4" style={{ borderLeft: p.color ? `4px solid ${p.color}` : undefined }}>
        {p.children.map(c => (
          <ChildView key={c.id} c={c} />
        ))}
      </div>
    )
  }
  if (p.type === "button") return <ButtonView b={p.button} />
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
              {p.fields.map(f => (
                <div key={f.id} className={f.inline ? "col-span-1" : "col-span-3"}>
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
              {p.timestamp && tr("embed.today", { time: "12:00 PM" })}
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
  const site = useSite()
  const tr = useMessages(builderMessages)
  const buttons = msg.parts.filter(p => p.type === "button")
  return (
    <div className={cn("flex gap-3 font-sans text-[15px] leading-[1.375] text-[#dbdee1]", className)}>
      <BotAvatar size={40} />
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex items-center gap-1.5">
          <span className="font-medium text-white">{site.name}</span>
          <span className="rounded bg-[#5865f2] px-1 text-[10px] font-semibold leading-[15px] text-white">APP</span>
          <span className="text-xs text-[#949ba4]">{tr("embed.today", { time: "12:00 PM" })}</span>
        </div>
        {msg.content && <Markdown text={msg.content} />}
        {msg.parts
          .filter(p => p.type !== "button")
          .map(p => (
            <PartView key={p.id} p={p} />
          ))}
        {buttons.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {buttons.map(p => (
              <PartView key={p.id} p={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
