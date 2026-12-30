"use client"

import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { ArrowUpRight, Check, ChevronDown, Copy, Loader2, Play, Server, SignalHigh, Users } from "lucide-react"
import { cn } from "@/lib/utils"
import { useLocale } from "@/components/site/locale"
import { Counter } from "@/components/home/counter"
import { compact, useStatus } from "@/lib/site/live"

const BASE = "https://api.lowest.pro"

const text = {
  en: {
    online: "All systems online", partial: "Some shards are down", checking: "Checking…", offline: "The API is not answering",
    title: "lowest API", lead: "A small public API with the live state of the bot. No key needed.",
    servers: "Servers", users: "Users", latency: "Latency", endpoints: "Endpoints",
    root: "Name, state and version of the API.", status: "Servers, users, commands, latency and every shard.",
    transcript: "A saved ticket transcript. The ID comes with the link lowest sends when a ticket closes.",
    run: "Try it", again: "Run again", copy: "Copy URL", copied: "Copied", failed: "The request failed.",
    mine: "Your transcripts",
  },
  es: {
    online: "Todo en línea", partial: "Hay shards caídos", checking: "Comprobando…", offline: "La API no responde",
    title: "API de lowest", lead: "Una API pública y pequeña con el estado del bot en vivo. No pide clave.",
    servers: "Servidores", users: "Usuarios", latency: "Latencia", endpoints: "Rutas",
    root: "Nombre, estado y versión de la API.", status: "Servidores, usuarios, comandos, latencia y cada shard.",
    transcript: "La transcripción guardada de un ticket. El ID viene en el enlace que lowest envía al cerrarlo.",
    run: "Probar", again: "Repetir", copy: "Copiar URL", copied: "Copiado", failed: "La petición falló.",
    mine: "Tus transcripciones",
  },
}

type Words = (typeof text)["en"]

function Endpoint({ path, about, live, t, delay }: { path: string; about: string; live: boolean; t: Words; delay: number }) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)
  const [result, setResult] = useState<{ code: number; ms: number; body: string } | null>(null)

  async function run() {
    setOpen(true)
    setBusy(true)
    const started = performance.now()
    try {
      const res = await fetch(`${BASE}${path}`, { cache: "no-store", headers: { Accept: "application/json" }, signal: AbortSignal.timeout(8000) })
      const body = JSON.stringify(await res.json(), null, 2)
      setResult({ code: res.status, ms: Math.round(performance.now() - started), body })
    } catch {
      setResult({ code: 0, ms: Math.round(performance.now() - started), body: t.failed })
    }
    setBusy(false)
  }

  async function copy() {
    await navigator.clipboard?.writeText(`${BASE}${path}`)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const button = "inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-xs font-semibold text-white/75 transition hover:border-brand-200/40 hover:text-white"

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.45 }}
      className="rounded-[20px] border border-white/[0.07] bg-white/[0.025] p-5 transition hover:border-brand-200/20"
    >
      <div className="flex flex-wrap items-center gap-3">
        <span className="rounded-md bg-brand-500/20 px-2 py-1 font-mono text-[11px] font-bold text-brand-100">GET</span>
        <code className="min-w-0 break-all font-mono text-sm text-white">{path}</code>
        <span className="ml-auto flex gap-2">
          <button type="button" onClick={copy} className={button}>
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}{copied ? t.copied : t.copy}
          </button>
          {live && (
            <button type="button" onClick={run} disabled={busy} className={button}>
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}{result ? t.again : t.run}
            </button>
          )}
        </span>
      </div>
      <p className="mt-3 text-sm text-white/50">{about}</p>

      {result && (
        <>
          <button type="button" onClick={() => setOpen(v => !v)} aria-expanded={open} className="mt-4 flex items-center gap-2 text-xs text-white/45 hover:text-white">
            <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")} />
            <span className={result.code === 200 ? "text-emerald-300" : "text-rose-300"}>{result.code || "—"}</span>
            <span>{result.ms} ms</span>
          </button>
          <AnimatePresence initial={false}>
            {open && (
              <motion.pre
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <code className="mt-3 block max-h-72 overflow-auto rounded-xl border border-white/[0.06] bg-[#0a0810] p-4 font-mono text-xs leading-relaxed text-brand-100/90">{result.body}</code>
              </motion.pre>
            )}
          </AnimatePresence>
        </>
      )}
    </motion.article>
  )
}

export function ApiHome() {
  const t = text[useLocale() === "es" ? "es" : "en"]
  const { data, error } = useStatus()
  const ok = data && data.operational && data.shardsOnline === data.totalShards
  const link = "inline-flex items-center gap-1 text-white/55 transition hover:text-white"
  // The menu and footer links belong to lowest.pro, not to the API's address.
  useEffect(() => {
    if (!location.hostname.startsWith("api.")) return
    const onClick = (event: MouseEvent) => {
      const href = (event.target as Element).closest?.("a")?.getAttribute("href")
      if (!href?.startsWith("/")) return
      event.preventDefault()
      event.stopPropagation()
      location.href = `https://lowest.pro${href}`
    }
    document.addEventListener("click", onClick, true)
    return () => document.removeEventListener("click", onClick, true)
  }, [])
  const stats = [
    { icon: Server, label: t.servers, value: data?.servers, show: (n: number) => <Counter value={n} /> },
    { icon: Users, label: t.users, value: data?.users, show: (n: number) => compact(n) },
    { icon: SignalHigh, label: t.latency, value: data?.latency, show: (n: number) => `${n} ms` },
  ]

  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-20">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="pt-16 text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-xs font-medium text-white/70">
          <span className={cn("h-2 w-2 rounded-full", ok ? "bg-emerald-400" : error && !data ? "bg-rose-500" : "bg-amber-300", "animate-pulse")} />
          {data ? (ok ? t.online : t.partial) : error ? t.offline : t.checking}
        </span>
        <h1 className="mt-5 font-display text-4xl font-semibold md:text-6xl">{t.title}</h1>
        <p className="mx-auto mt-4 max-w-md text-white/50">{t.lead}</p>
      </motion.div>

      <div className="mt-10 grid gap-3 sm:grid-cols-3">
        {stats.map(({ icon: Icon, label, value, show }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.07 }}
            className="rounded-[20px] border border-white/[0.07] bg-[radial-gradient(90%_90%_at_95%_0%,rgba(155,127,224,0.13),transparent_70%)] bg-white/[0.02] p-5"
          >
            <p className="flex items-center gap-2 text-xs text-white/45"><Icon className="h-4 w-4 text-brand-200" />{label}</p>
            <p className="mt-1 font-display text-2xl font-semibold tabular-nums">{value === undefined ? "—" : show(value)}</p>
          </motion.div>
        ))}
      </div>

      <h2 className="mt-12 font-display text-xl font-semibold">{t.endpoints}</h2>
      <p className="mt-1 font-mono text-xs text-white/35">{BASE}</p>
      <div className="mt-4 grid gap-3">
        <Endpoint path="/" about={t.root} live t={t} delay={0.25} />
        <Endpoint path="/status" about={t.status} live t={t} delay={0.32} />
        <Endpoint path="/transcripts/{id}" about={t.transcript} live={false} t={t} delay={0.39} />
      </div>
      <p className="mt-6 text-center text-sm">
        <a className={link} href="https://lowest.pro/transcripts">{t.mine}<ArrowUpRight className="h-3.5 w-3.5" /></a>
      </p>
    </div>
  )
}
