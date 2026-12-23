"use client"

import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { ArrowUp, Check, Loader2, Sparkles, X } from "lucide-react"
import { saveSettings } from "@/app/dashboard/actions"
import { askAssistant } from "@/app/dashboard/ai-action"
import { reply, suggestions, type Change, type Pending } from "@/lib/dashboard/assistant"
import { useLocale } from "@/components/site/locale"
import { dashAssistantMessages } from "@/lib/i18n/areas/dashassistant"
import { useMessages } from "@/components/site/locale"
import { dashMessages } from "@/lib/i18n/areas/dashcore"
import { useServerMessage } from "./msg"
import { cn } from "@/lib/utils"
import type { Guild } from "./account"
import type { Modules, Settings } from "./settings-panel"

type Status = "pending" | "applying" | "applied" | "discarded" | "error"
type Item = { change: Change; status: Status; error?: string }
type Message = { id: number; role: "user" | "assistant"; text: string; items?: Item[] }

// Its text is translated while rendering, so it follows the selected language.
const GREETING: Message = { id: 0, role: "assistant", text: "" }

export function Assistant({ guild, settings, onSaved }: {
  guild: Guild
  settings: Settings
  onSaved: (modules: Modules & { prefix: string }) => void
}) {
  const locale = useLocale()
  const t = useMessages(dashMessages)
  const ta = useMessages(dashAssistantMessages)
  const serverMessage = useServerMessage()
  const [modules, setModules] = useState(settings.modules as Modules)
  const [prefix, setPrefix] = useState(settings.prefix)
  const [messages, setMessages] = useState<Message[]>([GREETING])
  const [text, setText] = useState("")
  const [thinking, setThinking] = useState(false)
  const pending = useRef<Pending | null>(null)
  const next = useRef(1)
  const end = useRef<HTMLDivElement>(null)

  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth", block: "end" }) }, [messages, thinking])

  function send(value: string) {
    const input = value.trim()
    if (!input || thinking) return
    setText("")
    const userMessage: Message = { id: next.current++, role: "user", text: input }
    setMessages(m => [...m, userMessage])
    setThinking(true)
    // Una pausa corta para que se lea como una conversación.
    setTimeout(async () => {
      const r = reply(input, { channels: settings.channels, roles: settings.roles, prefix, modules }, pending.current, locale)
      pending.current = r.pending ?? null
      // Lo que las reglas no entienden va a la IA; si falla, queda la respuesta de siempre.
      let answer = r.text
      if (r.unknown) {
        const ai = await askAssistant(guild.id, input).catch(() => ({ answer: undefined, issue: "AI is not available right now." }))
        answer = ai.answer ?? `${serverMessage(ai.issue ?? "")} ${r.text}`
      }
      setMessages(m => [...m, {
        id: next.current++, role: "assistant", text: answer,
        items: r.changes?.map(change => ({ change, status: "pending" as Status })),
      }])
      setThinking(false)
    }, 380)
  }

  function patchItem(messageId: number, changeId: string, patch: Partial<Item>) {
    setMessages(list => list.map(m => m.id !== messageId ? m : {
      ...m, items: m.items?.map(i => i.change.id === changeId ? { ...i, ...patch } : i),
    }))
  }

  async function approve(messageId: number, change: Change) {
    patchItem(messageId, change.id, { status: "applying" })
    try {
      const issue = await saveSettings(guild.id, { [change.key]: change.value })
      if (issue) return patchItem(messageId, change.id, { status: "error", error: issue })
      if (change.key === "prefix") setPrefix(change.value as string)
      else setModules(m => ({ ...m, [change.key]: change.value }))
      onSaved({ ...modules, prefix: change.key === "prefix" ? (change.value as string) : prefix, ...(change.key === "prefix" ? {} : { [change.key]: change.value }) } as Modules & { prefix: string })
      patchItem(messageId, change.id, { status: "applied" })
    } catch {
      patchItem(messageId, change.id, { status: "error", error: t("asst.interrupted") })
    }
  }

  return (
    <div className="mx-auto flex h-[calc(100svh-10rem)] min-h-[460px] max-w-3xl flex-col">
      <div className="mb-5">
        <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight"><Sparkles size={20} className="text-brand-200" />{t("asst.title")}</h1>
        <p className="mt-1 text-sm text-white/45">{t("asst.lead")}</p>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto rounded-2xl border border-white/[.06] bg-[#111014] p-4 sm:p-6" aria-live="polite">
        {messages.map(m => (
          <motion.div key={m.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}
            className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
            <div className={cn("max-w-[88%] space-y-3 text-sm leading-6", m.role === "user" ? "rounded-2xl rounded-br-md bg-brand-500 px-4 py-2.5 text-white" : "text-white/85")}>
              {(m.id === 0 || m.text) && <p className="whitespace-pre-line">{m.id === 0 ? ta("greeting") : m.text}</p>}
              {m.items?.map(({ change, status, error }) => (
                <div key={change.id} className="rounded-xl border border-white/[.08] bg-[#0b0911] p-4">
                  <p className="text-sm font-medium">{change.title}</p>
                  <ul className="mt-2 space-y-1 text-xs text-white/60">
                    {change.lines.map(l => <li key={l} className="break-words">• {l}</li>)}
                  </ul>
                  {error && <p role="alert" className="mt-2 text-xs text-rose-300">{serverMessage(error)}</p>}
                  <div className="mt-3 flex items-center gap-2">
                    {(status === "pending" || status === "error" || status === "applying") && <>
                      <button onClick={() => approve(m.id, change)} disabled={status === "applying"}
                        className="flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-black transition hover:bg-white/85 disabled:opacity-60">
                        {status === "applying" ? <Loader2 size={13} className="animate-spin" /> : <Check size={13} />}{status === "error" ? t("asst.tryAgain") : t("asst.approve")}
                      </button>
                      <button onClick={() => patchItem(m.id, change.id, { status: "discarded", error: undefined })} disabled={status === "applying"}
                        className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs text-white/60 transition hover:bg-white/5 hover:text-white disabled:opacity-60">
                        <X size={13} />{t("asst.discard")}
                      </button>
                    </>}
                    {status === "applied" && <span className="flex items-center gap-1.5 text-xs text-emerald-300"><Check size={13} />{t("asst.applied")}</span>}
                    {status === "discarded" && <span className="text-xs text-white/40">{t("asst.discarded")}</span>}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        ))}
        <AnimatePresence>
          {thinking && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex gap-1 py-2" aria-label={t("asst.thinking")}>
              {[0, 1, 2].map(i => <span key={i} className="h-1.5 w-1.5 animate-bounce rounded-full bg-white/40" style={{ animationDelay: `${i * 120}ms` }} />)}
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={end} />
      </div>

      <div className="mt-4 space-y-3">
        {messages.length < 3 && (
          <div className="flex flex-wrap gap-2">
            {suggestions(locale).map(s => (
              <button key={s} onClick={() => send(s)} className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-white/65 transition hover:border-white/25 hover:text-white">{s}</button>
            ))}
          </div>
        )}
        <form onSubmit={e => { e.preventDefault(); send(text) }} className="flex items-center gap-2 rounded-2xl border border-white/10 bg-[#111014] p-2 pl-4 focus-within:border-brand-400">
          <input value={text} onChange={e => setText(e.target.value)} maxLength={500} placeholder={t("asst.placeholder")} aria-label={t("asst.inputLabel")}
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-white/35" />
          <button disabled={!text.trim() || thinking} aria-label={t("asst.send")} className="grid h-9 w-9 place-items-center rounded-xl bg-white text-black transition hover:bg-white/85 disabled:opacity-30">
            <ArrowUp size={17} />
          </button>
        </form>
      </div>
    </div>
  )
}
