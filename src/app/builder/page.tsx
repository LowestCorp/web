"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useMemo, useState } from "react"
import { motion } from "framer-motion"
import { ArrowRight, ArrowUpRight, FileInput, MessageSquareText, Search, Users, Megaphone, LifeBuoy, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"
import { TEMPLATES, TEMPLATE_CATEGORIES } from "@/lib/builder/templates"
import { MessagePreview } from "@/components/builder/preview"
import { Reveal } from "@/components/site/reveal"

const ICONS = { Members: Users, Community: Sparkles, Tickets: LifeBuoy, Announcements: Megaphone }

export default function BuilderLanding() {
  const router = useRouter()
  const [cat, setCat] = useState<string>("All")
  const [q, setQ] = useState("")
  const [importing, setImporting] = useState(false)
  const [script, setScript] = useState("")

  const list = useMemo(
    () =>
      TEMPLATES.filter(t => (cat === "All" || t.category === cat) && (t.name + t.description).toLowerCase().includes(q.toLowerCase())),
    [cat, q],
  )

  const openScript = () => {
    if (!script.trim()) return
    sessionStorage.setItem("lowest_builder_import", script)
    router.push("/builder/edit?import=1")
  }

  return (
    <div className="mx-auto max-w-5xl px-5 pb-10 pt-12">
      <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-brand-200">
        <MessageSquareText className="h-5 w-5" />
      </span>
      <h1 className="mt-5 font-display text-4xl font-semibold tracking-tight">Builder</h1>
      <p className="mt-2 text-sm text-white/50">Build embeds and Components V2 messages for lowest. Copy the script or share a link.</p>

      <div className="mt-10 grid gap-4 md:grid-cols-[1.7fr_1fr]">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <Link
            href="/builder/edit"
            className="group grid h-full items-center gap-6 overflow-hidden rounded-[24px] border border-white/[0.07] bg-white/[0.02] p-4 transition hover:border-brand-400/30 sm:grid-cols-[1fr_1fr]"
          >
            <div className="rounded-xl border border-white/[0.06] bg-[#313338] p-3">
              <MessagePreview
                msg={{ content: "", parts: [{ id: "a", type: "container", color: "#7c5cbf", children: [{ id: "b", type: "text", content: "### Your message\n-# starts here" }] }] }}
                className="scale-[0.85] origin-top-left"
              />
            </div>
            <div className="pr-4">
              <div className="flex items-start justify-between">
                <h2 className="font-display text-lg font-semibold">Start from scratch</h2>
                <ArrowUpRight className="h-4 w-4 text-white/40 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
              </div>
              <span className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-4 py-1.5 text-sm">
                Open builder <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
              </span>
            </div>
          </Link>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}>
          <div className="flex h-full flex-col rounded-[24px] border border-white/[0.07] bg-white/[0.02] p-5">
            <div className="flex items-start justify-between">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-white/[0.05] text-brand-200">
                <FileInput className="h-4 w-4" />
              </span>
              <kbd className="rounded border border-white/10 px-1.5 font-mono text-[10px] text-white/35">Ctrl V</kbd>
            </div>
            {importing ? (
              <>
                <textarea
                  autoFocus
                  value={script}
                  onChange={e => setScript(e.target.value)}
                  placeholder="{container}…{/container}"
                  className="mt-3 min-h-[80px] flex-1 resize-none rounded-lg border border-white/[0.08] bg-black/30 p-2 font-mono text-xs outline-none focus:border-brand-400/50"
                />
                <button onClick={openScript} className="mt-2 rounded-lg bg-brand-500 py-2 text-sm font-medium hover:bg-brand-400">
                  Open in builder
                </button>
              </>
            ) : (
              <button onClick={() => setImporting(true)} className="mt-auto text-left">
                <h2 className="font-display text-lg font-semibold">Import script</h2>
                <p className="mt-1 text-sm text-white/45">Paste a script from ,createembed or a welcome message.</p>
              </button>
            )}
          </div>
        </motion.div>
      </div>

      <div className="mt-14 border-t border-white/[0.06] pt-10">
        <h2 className="font-display text-xl font-semibold">Templates</h2>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {["All", ...TEMPLATE_CATEGORIES].map(c => {
            const n = c === "All" ? TEMPLATES.length : TEMPLATES.filter(t => t.category === c).length
            return (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={cn(
                  "rounded-full px-3 py-1 text-xs transition",
                  cat === c ? "bg-white/[0.1] text-white" : "text-white/50 hover:text-white",
                )}
              >
                {c} <span className="ml-0.5 text-white/35">{n}</span>
              </button>
            )
          })}
          <label className="relative ml-auto w-full sm:w-56">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/30" />
            <input
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder="Search templates"
              className="w-full rounded-full border border-white/[0.08] bg-white/[0.03] py-1.5 pl-8 pr-3 text-xs outline-none focus:border-brand-400/50"
            />
          </label>
        </div>

        {TEMPLATE_CATEGORIES.filter(c => cat === "All" || c === cat).map(c => {
          const items = list.filter(t => t.category === c)
          if (!items.length) return null
          const Icon = ICONS[c]
          return (
            <div key={c} className="mt-8">
              <p className="flex items-center gap-2 text-sm font-medium text-white/80">
                <Icon className="h-4 w-4 text-brand-300" /> {c}
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((t, i) => (
                  <Reveal key={t.id} delay={i * 0.05}>
                    <Link
                      href={`/builder/edit?template=${t.id}`}
                      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.02] transition hover:border-brand-400/30"
                    >
                      <div className="pointer-events-none h-[190px] overflow-hidden bg-[#313338] p-3 [mask-image:linear-gradient(black_70%,transparent)]">
                        <MessagePreview msg={t.build()} className="origin-top-left scale-[0.78]" />
                      </div>
                      <div className="p-4">
                        <p className="font-medium">{t.name}</p>
                        <p className="mt-1 text-xs text-white/45">{t.description}</p>
                      </div>
                    </Link>
                  </Reveal>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
