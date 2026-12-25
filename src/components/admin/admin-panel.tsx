"use client"

import { useCallback, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { Check, KeyRound, Loader2, LogOut, Megaphone, Pencil, Server, Terminal, Trash2, TriangleAlert, Users, Wrench } from "lucide-react"
import { cn } from "@/lib/utils"
import { Announcement, compact, useLive } from "@/lib/site/live"
import { Counter } from "@/components/home/counter"
import { SiteEditor } from "@/components/admin/site-editor"
import { BannerView } from "@/components/site/banner"
import { BANNER_TEXT_MAX, BANNER_THEMES, type BannerTheme, normalizeTheme, safeLink } from "@/lib/site/banner"
import {
  createOutage,
  deleteOutage,
  listOutages,
  loginAdmin,
  logoutAdmin,
  updateOutage,
} from "@/app/admin/actions"

type Kind = Announcement["kind"]
type Status = Announcement["status"]

const KINDS: { id: Kind; label: string; icon: typeof Megaphone }[] = [
  { id: "announcement", label: "Announcement", icon: Megaphone },
  { id: "update", label: "Changelog", icon: Megaphone },
  { id: "maintenance", label: "Maintenance", icon: Wrench },
  { id: "incident", label: "Incident", icon: TriangleAlert },
]
const STATUSES: Status[] = ["investigating", "identified", "monitoring", "resolved"]
const empty = { title: "", description: "", kind: "announcement" as Kind, status: "investigating" as Status, banner: true, link: "", components: "", theme: "normal" as BannerTheme, bannerText: "", highlight: "", deadline: "", buttonText: "" }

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

export function AdminPanel({ authed: initialAuthed, initialItems }: { authed: boolean; initialItems: Announcement[] }) {
  const router = useRouter()
  useEffect(() => { localStorage.removeItem("admin_api_key") }, [])
  const [candidate, setCandidate] = useState("")
  const [tab, setTab] = useState<"posts" | "site">("posts")
  const [authed, setAuthed] = useState(initialAuthed)
  const [busy, setBusy] = useState(false)
  const [items, setItems] = useState<Announcement[]>(initialItems)
  const [form, setForm] = useState(empty)
  const [editing, setEditing] = useState<string | null>(null)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  const reload = useCallback(async () => {
    try {
      setItems(await listOutages())
    } catch {
      setMsg({ ok: false, text: "Could not refresh posts." })
    }
  }, [])

  const login = async () => {
    setBusy(true)
    setMsg(null)
    try {
      const result = await loginAdmin(candidate)
      if (!result.ok) throw new Error(result.error || "Couldn't sign in")
      setCandidate("")
      setAuthed(true)
      await reload()
      router.refresh()
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : "Sign-in failed." })
    } finally {
      setBusy(false)
    }
  }

  const signOut = async () => {
    await logoutAdmin()
    setAuthed(false)
    setItems([])
    router.refresh()
  }

  if (!authed) {
    return (
      <div className="mx-auto max-w-sm px-5 py-24">
        <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-brand-200">
          <KeyRound className="h-5 w-5" />
        </span>
        <h1 className="mt-5 font-display text-3xl font-semibold">Admin</h1>
        <p className="mt-2 text-sm text-white/60">Enter the website administrator password. Keep your bot API key private.</p>
        <form
          onSubmit={e => {
            e.preventDefault()
            login()
          }}
          className="mt-6 space-y-3"
        >
          <input
            type="password"
            value={candidate}
            onChange={e => setCandidate(e.target.value)}
            placeholder="Password"
            autoComplete="current-password"
            className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2.5 text-sm outline-none focus:border-brand-400/50"
          />
          <button disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 py-2.5 text-sm font-medium hover:bg-brand-400 disabled:opacity-60">
            {busy && <Loader2 className="h-4 w-4 animate-spin" />} Sign in
          </button>
          {msg && !msg.ok && <p className="text-sm text-rose-300">{msg.text}</p>}
        </form>
      </div>
    )
  }

  const field = "w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2.5 text-sm outline-none transition focus:border-brand-400/50"
  const hasStatus = form.kind === "incident" || form.kind === "maintenance"

  const submit = async () => {
    if (!form.title.trim() || !form.description.trim()) return setMsg({ ok: false, text: "Title and description are required." })
    if (form.link.trim() && !safeLink(form.link)) return setMsg({ ok: false, text: "The link must start with https:// or / (a page of this site)." })
    setBusy(true)
    setMsg(null)
    const body = {
      title: form.title.trim(),
      description: form.description.trim(),
      kind: form.kind,
      status: form.kind === "incident" || form.kind === "maintenance" ? form.status : "resolved",
      banner: form.banner,
      link: form.link.trim() || null,
      theme: form.theme,
      bannerText: form.bannerText.trim() || null,
      highlight: form.highlight.trim() || null,
      deadline: form.deadline || null,
      buttonText: form.buttonText.trim() || null,
      affectedComponents: form.components.split(",").map(s => s.trim()).filter(Boolean),
    }
    if (body.status === "resolved" && body.banner && (form.kind === "announcement" || form.kind === "update")) body.status = "monitoring"
    try {
      if (editing) await updateOutage(editing, body)
      else await createOutage(body)
      setMsg({ ok: true, text: editing ? "Updated." : "Published. It's live on the site." })
      setForm(empty)
      setEditing(null)
      await reload()
    } catch {
      setMsg({ ok: false, text: "Could not save post. Check your session." })
    } finally {
      setBusy(false)
    }
  }

  const patch = async (id: string, update: Partial<Announcement>) => {
    try {
      await updateOutage(id, update)
      await reload()
    } catch {
      setMsg({ ok: false, text: "Could not update post." })
    }
  }

  const remove = async (id: string) => {
    try {
      await deleteOutage(id)
      await reload()
    } catch {
      setMsg({ ok: false, text: "Could not delete post." })
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-5 pb-10 pt-12">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="font-display text-4xl font-semibold tracking-tight">Admin</h1>
          <p className="mt-2 text-sm text-white/50">
            {tab === "posts" ? "Publish to the site banner and changelog. Stats update in real time." : "Change the logo, texts and links of lowest.pro."}
          </p>
        </div>
        <button onClick={signOut} className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-white/50 hover:bg-white/5 hover:text-white">
          <LogOut className="h-4 w-4" /> Sign out
        </button>
      </div>

      <div className="mt-8"><LiveStats /></div>

      <div role="tablist" className="mt-8 inline-flex gap-1 rounded-full border border-white/[0.07] bg-white/[0.02] p-1">
        {( [["posts", "Announcements"], ["site", "Site"]] as const).map(([id, label]) => (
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

      {tab === "site" && <div className="mt-6"><SiteEditor /></div>}

      {tab === "posts" && (
        <>
          <div className="mt-6">
            <p className="mb-2 text-xs text-white/45">Banner preview</p>
            <div className="overflow-hidden rounded-xl border border-white/[0.07]">
              <BannerView
                preview
                banner={{
                  title: form.title || "Your title",
                  bannerText: form.bannerText,
                  link: form.link,
                  theme: form.theme,
                  highlight: form.highlight,
                  deadline: form.deadline,
                  buttonText: form.buttonText,
                }}
              />
            </div>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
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
                    <k.icon className="h-4 w-4" />{k.label}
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
                        className={cn("rounded-full border px-3 py-1 text-xs capitalize", form.status === s ? "border-brand-400/60 bg-brand-500/15" : "border-white/[0.08] text-white/50")}
                      >{s}</button>
                    ))}
                  </div>
                )}
                {hasStatus && (
                  <input className={field} placeholder="Affected (comma separated): music, api, shard 3" value={form.components} onChange={e => setForm(f => ({ ...f, components: e.target.value }))} />
                )}
                <label className="block text-xs text-white/45">
                  <span className="flex justify-between">
                    Banner text (one short line)
                    <span className="tabular-nums">{form.bannerText.length}/{BANNER_TEXT_MAX}</span>
                  </span>
                  <input className={cn(field, "mt-1.5 text-white")} placeholder="Shown in the banner next to the title" maxLength={BANNER_TEXT_MAX} value={form.bannerText} onChange={e => setForm(f => ({ ...f, bannerText: e.target.value }))} />
                </label>
                <input className={field} placeholder="Highlight in the banner text (comma separated phrases)" maxLength={300} value={form.highlight} onChange={e => setForm(f => ({ ...f, highlight: e.target.value }))} />
                <div role="group" aria-label="Banner theme" className="flex flex-wrap gap-1.5">
                  {BANNER_THEMES.map(t => (
                    <button
                      key={t.id}
                      type="button"
                      aria-pressed={form.theme === t.id}
                      onClick={() => setForm(f => ({ ...f, theme: t.id }))}
                      className={cn("rounded-full border px-3 py-1 text-xs", form.theme === t.id ? "border-brand-400/60 bg-brand-500/15" : "border-white/[0.08] text-white/50")}
                    >{t.label}</button>
                  ))}
                </div>
                <label className="block text-xs text-white/45">
                  Countdown deadline (optional)
                  <input type="date" className={cn(field, "mt-1.5 [color-scheme:dark]")} value={form.deadline} onChange={e => setForm(f => ({ ...f, deadline: e.target.value }))} />
                </label>
                <input className={field} placeholder="Button text (default: Learn more)" maxLength={40} value={form.buttonText} onChange={e => setForm(f => ({ ...f, buttonText: e.target.value }))} />
                <input className={field} placeholder="Link (optional) /commands or https://…" value={form.link} onChange={e => setForm(f => ({ ...f, link: e.target.value }))} />
                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/[0.07] px-3.5 py-2.5 text-sm">
                  Show as site banner
                  <button type="button" onClick={() => setForm(f => ({ ...f, banner: !f.banner }))} className={cn("relative h-5 w-9 rounded-full transition", form.banner ? "bg-brand-500" : "bg-white/15")}>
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
                    <button onClick={() => { setEditing(null); setForm(empty) }} className="rounded-xl border border-white/10 px-4 text-sm text-white/60">Cancel</button>
                  )}
                </div>
                {msg && <p className={cn("text-sm", msg.ok ? "text-emerald-300" : "text-rose-300")}>{msg.text}</p>}
              </div>
            </div>

            <div className="space-y-3">
              {!items.length && <p className="rounded-2xl border border-dashed border-white/10 p-10 text-center text-sm text-white/40">Nothing published yet.</p>}
              {items.map(a => (
                <div key={a.id} className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
                  <div className="flex items-start gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{a.title}</p>
                      <p className="mt-0.5 text-xs text-white/40">
                        {a.kind} · {a.status}{a.banner ? " · banner" : ""} · {new Date(a.createdAt).toLocaleString("en-US")}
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
                          theme: normalizeTheme(a.theme),
                          bannerText: a.bannerText || "",
                          highlight: a.highlight || "",
                          deadline: a.deadline || "",
                          buttonText: a.buttonText || "",
                        })
                        window.scrollTo({ top: 0, behavior: "smooth" })
                      }}
                      className="rounded-lg p-1.5 text-white/40 hover:bg-white/5 hover:text-white"
                    ><Pencil className="h-4 w-4" /></button>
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
                      <button onClick={() => patch(a.id, { status: "resolved" })} className="rounded-full border border-emerald-400/20 px-2.5 py-1 text-[11px] text-emerald-300">Mark resolved</button>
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
