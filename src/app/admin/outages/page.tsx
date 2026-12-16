"use client"

import { useCallback, useEffect, useState } from "react"
import { motion } from "framer-motion"
import { Check, KeyRound, Loader2, LogOut, Megaphone, Pencil, Server, Terminal, Trash2, TriangleAlert, Users, Wrench } from "lucide-react"
import { cn } from "@/lib/utils"
import { Announcement, compact, useLive } from "@/lib/api/live"
import { Counter } from "@/components/home/counter"
import { site } from "@/lib/site"
import { SiteEditor } from "@/components/admin/site-editor"

type Kind = Announcement["kind"]
type Status = Announcement["status"]

const KINDS: { id: Kind; label: string; icon: any }[] = [
  { id: "announcement", label: "Announcement", icon: Megaphone },
  { id: "update", label: "Update", icon: Megaphone },
  { id: "maintenance", label: "Maintenance", icon: Wrench },
  { id: "incident", label: "Incident", icon: TriangleAlert },
]
const STATUSES: Status[] = ["investigating", "identified", "monitoring", "resolved"]

const empty = { title: "", description: "", kind: "announcement" as Kind, status: "investigating" as Status, banner: true, link: "", components: "" }

async function api(path: string, key: string, init: RequestInit = {}) {
  const res = await fetch(`${site.api}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}`, ...(init.headers || {}) },
  })
  if (!res.ok) throw new Error((await res.json().catch(() => null))?.error || `Error ${res.status}`)
  return res.json()
}

function LiveStats() {
  const { data } = useLive()
  const items = [
    { icon: Server, label: "Servers", value: data?.servers },
    { icon: Users, label: "Users", value: data?.users },
    { icon: Terminal, label: "Commands", value: data?.commands },
  ]
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {items.map(i => (
        <div key={i.label} className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
          <p className="flex items-center gap-2 text-xs text-white/45">
            <i.icon className="h-3.5 w-3.5 text-brand-300" /> {i.label}
            <span className="ml-auto flex items-center gap-1 text-[10px] text-emerald-300">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" /> live
            </span>
          </p>
          <p className="mt-2 font-display text-3xl font-semibold tabular-nums">{i.value !== undefined ? <Counter value={i.value} /> : "—"}</p>
        </div>
      ))}
    </div>
  )
}

export default function AdminPage() {
  const [key, setKey] = useState("")
  const [tab, setTab] = useState<"posts" | "site">("posts")
  const [authed, setAuthed] = useState(false)
  const [checking, setChecking] = useState(true)
  const [items, setItems] = useState<Announcement[]>([])
  const [form, setForm] = useState(empty)
  const [editing, setEditing] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  const load = useCallback(async () => {
    const res = await fetch(`${site.api}/announcements`, { cache: "no-store" })
    const json = await res.json()
    setItems(json.items || [])
  }, [])

  const login = useCallback(
    async (candidate: string) => {
      setChecking(true)
      try {
        const { valid } = await api("/validate-key", candidate, { method: "POST", body: JSON.stringify({ api_key: candidate }) })
        if (!valid) throw new Error("Invalid key")
        localStorage.setItem("admin_api_key", candidate)
        setKey(candidate)
        setAuthed(true)
        await load()
      } catch (e: any) {
        localStorage.removeItem("admin_api_key")
        setAuthed(false)
        if (candidate) setMsg({ ok: false, text: e.message })
      } finally {
        setChecking(false)
      }
    },
    [load],
  )

  useEffect(() => {
    const stored = localStorage.getItem("admin_api_key")
    if (stored) login(stored)
    else setChecking(false)
  }, [login])

  const submit = async () => {
    if (!form.title.trim() || !form.description.trim()) return setMsg({ ok: false, text: "Title and description are required." })
    setBusy(true)
    const body = {
      title: form.title.trim(),
      description: form.description.trim(),
      kind: form.kind,
      status: form.kind === "incident" || form.kind === "maintenance" ? form.status : "resolved",
      banner: form.banner,
      link: form.link.trim() || null,
      affectedComponents: form.components.split(",").map(s => s.trim()).filter(Boolean),
    }
    // Los anuncios normales no tienen estado: se guardan como "resolved" pero siguen visibles si son banner.
    if (body.status === "resolved" && body.banner && (form.kind === "announcement" || form.kind === "update")) body.status = "monitoring"
    try {
      if (editing) await api(`/outages/${editing}`, key, { method: "PATCH", body: JSON.stringify(body) })
      else await api("/outages", key, { method: "POST", body: JSON.stringify(body) })
      setMsg({ ok: true, text: editing ? "Updated." : "Published. It's live on the site and status page." })
      setForm(empty)
      setEditing(null)
      await load()
    } catch (e: any) {
      setMsg({ ok: false, text: e.message })
    } finally {
      setBusy(false)
    }
  }

  const patch = async (id: string, update: Partial<Announcement>) => {
    try {
      await api(`/outages/${id}`, key, { method: "PATCH", body: JSON.stringify(update) })
      await load()
    } catch (e: any) {
      setMsg({ ok: false, text: e.message })
    }
  }

  const remove = async (id: string) => {
    try {
      await api(`/outages/${id}`, key, { method: "DELETE" })
      await load()
    } catch (e: any) {
      setMsg({ ok: false, text: e.message })
    }
  }

  if (checking) {
    return (
      <div className="grid min-h-[60vh] place-items-center">
        <Loader2 className="h-6 w-6 animate-spin text-brand-300" />
      </div>
    )
  }

  if (!authed) {
    return (
      <div className="mx-auto max-w-sm px-5 py-24">
        <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-brand-200">
          <KeyRound className="h-5 w-5" />
        </span>
        <h1 className="mt-5 font-display text-3xl font-semibold">Admin</h1>
        <p className="mt-2 text-sm text-white/50">Enter the ADMIN_API_KEY from the bot&apos;s .env.</p>
        <form
          onSubmit={e => {
            e.preventDefault()
            login(key)
          }}
          className="mt-6 space-y-3"
        >
          <input
            type="password"
            value={key}
            onChange={e => setKey(e.target.value)}
            placeholder="API key"
            className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2.5 text-sm outline-none focus:border-brand-400/50"
          />
          <button className="w-full rounded-xl bg-brand-500 py-2.5 text-sm font-medium hover:bg-brand-400">Sign in</button>
          {msg && !msg.ok && <p className="text-sm text-rose-300">{msg.text}</p>}
        </form>
      </div>
    )
  }

  const field = "w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2.5 text-sm outline-none transition focus:border-brand-400/50"
  const hasStatus = form.kind === "incident" || form.kind === "maintenance"

  return (
    <div className="mx-auto max-w-5xl px-5 pb-10 pt-12">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="font-display text-4xl font-semibold tracking-tight">Admin</h1>
          <p className="mt-2 text-sm text-white/50">
            {tab === "posts" ? "Publish to the site banner and the status page. Stats update in real time." : "Change the logo, texts and links of lowest.pro."}
          </p>
        </div>
        <button
          onClick={() => {
            localStorage.removeItem("admin_api_key")
            setAuthed(false)
            setKey("")
          }}
          className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-white/50 hover:bg-white/5 hover:text-white"
        >
          <LogOut className="h-4 w-4" /> Sign out
        </button>
      </div>

      <div className="mt-8">
        <LiveStats />
      </div>

      <div role="tablist" className="mt-8 inline-flex gap-1 rounded-full border border-white/[0.07] bg-white/[0.02] p-1">
        {(
          [
            ["posts", "Announcements"],
            ["site", "Site"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={cn("rounded-full px-4 py-1.5 text-sm transition", tab === id ? "bg-white/[0.09] text-white" : "text-white/50 hover:text-white")}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "site" && (
        <div className="mt-6">
          <SiteEditor apiKey={key} />
        </div>
      )}

      {tab === "posts" && (
      <>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        {/* Formulario */}
        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5">
          <p className="text-sm font-semibold">{editing ? "Edit" : "New"} post</p>
          <div className="mt-4 grid grid-cols-4 gap-1.5">
            {KINDS.map(k => (
              <button
                key={k.id}
                onClick={() => setForm(f => ({ ...f, kind: k.id }))}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-xl border px-2 py-2.5 text-[11.5px] transition",
                  form.kind === k.id ? "border-brand-400/60 bg-brand-500/15 text-white" : "border-white/[0.07] text-white/50 hover:text-white",
                )}
              >
                <k.icon className="h-4 w-4" />
                {k.label}
              </button>
            ))}
          </div>
          <div className="mt-4 space-y-3">
            <input className={field} placeholder="Title" maxLength={200} value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
            <textarea
              className={cn(field, "min-h-[120px] resize-y")}
              placeholder="What's happening?"
              maxLength={5000}
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            />
            {hasStatus && (
              <div className="flex flex-wrap gap-1.5">
                {STATUSES.map(s => (
                  <button
                    key={s}
                    onClick={() => setForm(f => ({ ...f, status: s }))}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs capitalize",
                      form.status === s ? "border-brand-400/60 bg-brand-500/15" : "border-white/[0.08] text-white/50",
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
            {hasStatus && (
              <input className={field} placeholder="Affected (comma separated): music, api, shard 3" value={form.components} onChange={e => setForm(f => ({ ...f, components: e.target.value }))} />
            )}
            <input className={field} placeholder="Link (optional) https://…" value={form.link} onChange={e => setForm(f => ({ ...f, link: e.target.value }))} />
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/[0.07] px-3.5 py-2.5 text-sm">
              Show as site banner
              <button
                type="button"
                onClick={() => setForm(f => ({ ...f, banner: !f.banner }))}
                className={cn("relative h-5 w-9 rounded-full transition", form.banner ? "bg-brand-500" : "bg-white/15")}
              >
                <motion.span layout className={cn("absolute top-0.5 h-4 w-4 rounded-full bg-white", form.banner ? "right-0.5" : "left-0.5")} />
              </button>
            </label>
            <div className="flex gap-2">
              <button
                onClick={submit}
                disabled={busy}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand-500 py-2.5 text-sm font-medium hover:bg-brand-400 disabled:opacity-60"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                {editing ? "Save changes" : "Publish"}
              </button>
              {editing && (
                <button
                  onClick={() => {
                    setEditing(null)
                    setForm(empty)
                  }}
                  className="rounded-xl border border-white/10 px-4 text-sm text-white/60"
                >
                  Cancel
                </button>
              )}
            </div>
            {msg && <p className={cn("text-sm", msg.ok ? "text-emerald-300" : "text-rose-300")}>{msg.text}</p>}
          </div>
        </div>

        {/* Lista */}
        <div className="space-y-3">
          {!items.length && <p className="rounded-2xl border border-dashed border-white/10 p-10 text-center text-sm text-white/40">Nothing published yet.</p>}
          {items.map(a => (
            <div key={a.id} className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
              <div className="flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{a.title}</p>
                  <p className="mt-0.5 text-xs text-white/40">
                    {a.kind} · {a.status}
                    {a.banner ? " · banner" : ""} · {new Date(a.createdAt).toLocaleString()}
                  </p>
                </div>
                <button
                  title="Edit"
                  onClick={() => {
                    setEditing(a.id)
                    setForm({
                      title: a.title,
                      description: a.description,
                      kind: a.kind || "incident",
                      status: a.status,
                      banner: Boolean(a.banner),
                      link: a.link || "",
                      components: (a.affectedComponents || []).join(", "),
                    })
                    window.scrollTo({ top: 0, behavior: "smooth" })
                  }}
                  className="rounded-lg p-1.5 text-white/40 hover:bg-white/5 hover:text-white"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button title="Delete" onClick={() => remove(a.id)} className="rounded-lg p-1.5 text-white/40 hover:bg-rose-500/10 hover:text-rose-300">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-2 line-clamp-3 text-sm text-white/55">{a.description}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <button onClick={() => patch(a.id, { banner: !a.banner })} className="rounded-full border border-white/10 px-2.5 py-1 text-[11px] text-white/60 hover:text-white">
                  {a.banner ? "Remove banner" : "Show as banner"}
                </button>
                {a.status !== "resolved" && (
                  <button onClick={() => patch(a.id, { status: "resolved" })} className="rounded-full border border-emerald-400/20 px-2.5 py-1 text-[11px] text-emerald-300">
                    Mark resolved
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
      <p className="mt-8 text-center text-xs text-white/30">
        {compact(items.length)} posts · banner shows the newest unresolved post with &quot;site banner&quot; on
      </p>
      </>
      )}
    </div>
  )
}
