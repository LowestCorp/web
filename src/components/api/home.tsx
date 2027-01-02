"use client"

import { urls } from "@/lib/site/env"
import { useEffect, useState } from "react"
import { PageHeader, Reveal, SpotCard } from "@/components/kit"
import { ArrowUpRight, Check, ChevronDown, Copy, Loader2, Play, Server, SignalHigh, Users } from "lucide-react"
import { cn } from "@/lib/utils"
import { useLocale } from "@/components/site/locale"
import { Counter } from "@/components/home/counter"
import { compact, useStatus } from "@/lib/site/live"
import { btn } from "@/components/dashboard/styles"

const BASE = urls.api

const text = {
  en: {
    online: "All systems online", partial: "Some shards are down", checking: "Checking…", offline: "The API is not answering",
    title: "lowest API", lead: "A small public API with the live state of the bot. No key needed.",
    servers: "Servers", users: "Users", latency: "Latency", endpoints: "Endpoints",
    root: "Name, state and version of the API.", status: "Servers, users, commands, latency and every shard.",
    run: "Try it", again: "Run again", copy: "Copy URL", copied: "Copied", failed: "The request failed.",
    mine: "Your transcripts",
  },
  es: {
    online: "Todo en línea", partial: "Hay shards caídos", checking: "Comprobando…", offline: "La API no responde",
    title: "API de lowest", lead: "Una API pública y pequeña con el estado del bot en vivo. No pide clave.",
    servers: "Servidores", users: "Usuarios", latency: "Latencia", endpoints: "Rutas",
    root: "Nombre, estado y versión de la API.", status: "Servidores, usuarios, comandos, latencia y cada shard.",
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


  return (
    <Reveal delay={delay}>
    <SpotCard className="p-5 [--ui-radius:28px] sm:p-6">
      <div className="flex flex-wrap items-center gap-3">
        <span className="rounded-md bg-brand-500/20 px-2 py-1 font-mono text-[11px] font-bold text-brand-100">GET</span>
        <code className="min-w-0 break-all font-mono text-sm text-white">{path}</code>
        <span className="ml-auto flex gap-2">
          <button type="button" onClick={copy} className={btn}>
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}{copied ? t.copied : t.copy}
          </button>
          {live && (
            <button type="button" onClick={run} disabled={busy} className={btn}>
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
          <div className="ui-collapse" data-open={open ? "" : undefined}>
            <pre>
              <code className="mt-3 block max-h-72 overflow-auto rounded-2xl border border-line bg-[#0a0810] p-4 font-mono text-xs leading-relaxed text-brand-100/90">{result.body}</code>
            </pre>
          </div>
        </>
      )}
    </SpotCard>
    </Reveal>
  )
}

export function ApiHome() {
  const t = text[useLocale() === "es" ? "es" : "en"]
  const { data, error } = useStatus()
  const ok = data && data.operational && data.shardsOnline === data.totalShards
  const link = btn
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
    <div className="pb-20">
      <PageHeader center title={t.title} lead={t.lead}>
        <p className="mt-5 flex justify-center">
          <span className="ui-hairline inline-flex items-center gap-2 rounded-full bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-white/70">
            <span className={cn("ui-loop h-2 w-2 animate-pulse rounded-full", ok ? "bg-emerald-400" : error && !data ? "bg-rose-500" : "bg-amber-300")} />
            {data ? (ok ? t.online : t.partial) : error ? t.offline : t.checking}
          </span>
        </p>
      </PageHeader>
      <div className="mx-auto w-full max-w-3xl px-5">

      <div className="mt-2 grid gap-3 sm:grid-cols-3">
        {stats.map(({ icon: Icon, label, value, show }, i) => (
          <Reveal key={label} delay={i * 0.07}>
          <SpotCard className="h-full p-5 [--ui-radius:28px]">
            <p className="flex items-center gap-2 text-xs text-white/45"><Icon className="h-4 w-4 text-brand-200" />{label}</p>
            <p className="mt-1 font-display text-2xl font-semibold tabular-nums">{value === undefined ? "—" : show(value)}</p>
          </SpotCard>
          </Reveal>
        ))}
      </div>

      <h2 className="ui-title mt-12 font-display text-2xl font-semibold tracking-tight">{t.endpoints}</h2>
      <p className="mt-1 font-mono text-xs text-white/35">{BASE}</p>
      <div className="mt-4 grid gap-3">
        <Endpoint path="/" about={t.root} live t={t} delay={0.25} />
        <Endpoint path="/status" about={t.status} live t={t} delay={0.32} />
      </div>
      <p className="mt-8 flex justify-center">
        <a className={link} href={urls.transcripts}>{t.mine}<ArrowUpRight className="h-3.5 w-3.5" /></a>
      </p>
      </div>
    </div>
  )
}
