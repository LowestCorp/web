"use client"

import { useEffect, useMemo, useState } from "react"
import { Check, ImageIcon, Link2, Loader2, RotateCcw, Sparkles, Type } from "lucide-react"
import { cn } from "@/lib/utils"
import { site as staticSite } from "@/lib/site"
import { DEFAULT_SETTINGS, SiteSettings } from "@/lib/site-settings"
import { Fancy, Logo } from "@/components/site/settings"

const field = "w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2.5 text-sm outline-none transition focus:border-brand-400/50"

function Section({ icon: Icon, title, hint, children }: { icon: typeof Type; title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5">
      <div className="mb-4 flex items-center gap-2.5">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-white/[0.05] text-brand-200">
          <Icon className="h-4 w-4" />
        </span>
        <div>
          <p className="text-sm font-semibold">{title}</p>
          {hint && <p className="text-xs text-white/40">{hint}</p>}
        </div>
      </div>
      <div className="space-y-3">{children}</div>
    </section>
  )
}

const Label = ({ children }: { children: React.ReactNode }) => <span className="mb-1.5 block text-xs text-white/45">{children}</span>

/** Ajustes de la web: logo, nombre, textos de la portada, enlaces y footer. */
export function SiteEditor({ apiKey }: { apiKey: string }) {
  const [saved, setSaved] = useState<SiteSettings | null>(null)
  const [form, setForm] = useState<SiteSettings>(DEFAULT_SETTINGS)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [stamp, setStamp] = useState(0)

  useEffect(() => {
    fetch(`${staticSite.api}/site`, { cache: "no-store" })
      .then(r => r.json())
      .then((d: SiteSettings) => {
        const s = { ...DEFAULT_SETTINGS, ...d, logo: { ...DEFAULT_SETTINGS.logo, ...d.logo }, hero: { ...DEFAULT_SETTINGS.hero, ...d.hero }, cta: { ...DEFAULT_SETTINGS.cta, ...d.cta }, links: { ...DEFAULT_SETTINGS.links, ...d.links }, footer: { ...DEFAULT_SETTINGS.footer, ...d.footer } }
        setSaved(s)
        setForm(s)
      })
      .catch(() => setMsg({ ok: false, text: "Couldn't load the settings from the bot" }))
  }, [])

  const set = <K extends keyof SiteSettings>(k: K, v: Partial<SiteSettings[K]> | SiteSettings[K]) =>
    setForm(f => ({ ...f, [k]: typeof v === "object" && v !== null && !Array.isArray(v) ? { ...(f[k] as object), ...v } : v }))

  const dirty = useMemo(() => saved && JSON.stringify({ ...saved, logoUrl: "" }) !== JSON.stringify({ ...form, logoUrl: "" }), [saved, form])

  // Vista previa del logo según la opción elegida.
  const preview: SiteSettings = {
    ...form,
    logoUrl: form.logo.source === "custom" ? form.logo.url || "/lowest.png" : `${staticSite.api}/logo.png?variant=${form.logo.source}&t=${stamp}`,
  }

  const save = async () => {
    setBusy(true)
    setMsg(null)
    try {
      const res = await fetch(`${staticSite.api}/site`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({ name: form.name, description: form.description, logo: form.logo, hero: form.hero, cta: form.cta, links: form.links, footer: form.footer }),
      })
      if (!res.ok) throw new Error((await res.json().catch(() => null))?.error || `Error ${res.status}`)
      const next = await res.json()
      setSaved({ ...form, ...next })
      setForm(f => ({ ...f, ...next }))
      setStamp(Date.now())
      setMsg({ ok: true, text: "Saved. The site updates within a minute." })
    } catch (e: any) {
      setMsg({ ok: false, text: e.message })
    } finally {
      setBusy(false)
    }
  }

  if (!saved && !msg) {
    return (
      <div className="grid place-items-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-brand-300" />
      </div>
    )
  }

  const LOGO_OPTIONS = [
    { id: "clean", label: "Bot avatar, no background", hint: "Cut out automatically from the current avatar" },
    { id: "avatar", label: "Bot avatar", hint: "The avatar as it is on Discord" },
    { id: "custom", label: "Custom image", hint: "Any image link" },
  ] as const

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="space-y-5">
        <Section icon={ImageIcon} title="Logo" hint="Used in the header, footer, tab icon and link previews. It follows the bot's avatar.">
          <div className="grid gap-2 sm:grid-cols-3">
            {LOGO_OPTIONS.map(o => {
              const s: SiteSettings = {
                ...form,
                logo: { ...form.logo, source: o.id },
                logoUrl: o.id === "custom" ? form.logo.url || "/lowest.png" : `${staticSite.api}/logo.png?variant=${o.id}&t=${stamp}`,
              }
              return (
                <button
                  key={o.id}
                  onClick={() => set("logo", { source: o.id })}
                  className={cn(
                    "flex flex-col items-center gap-2.5 rounded-xl border p-3 text-center transition",
                    form.logo.source === o.id ? "border-brand-400/60 bg-brand-500/10" : "border-white/[0.07] hover:border-white/15",
                  )}
                >
                  <span className="grid h-16 w-full place-items-center rounded-lg bg-[repeating-conic-gradient(#ffffff0d_0%_25%,transparent_0%_50%)] bg-[length:14px_14px]">
                    <Logo size={44} settings={s} />
                  </span>
                  <span className="text-[12.5px] font-medium">{o.label}</span>
                  <span className="text-[11px] leading-snug text-white/40">{o.hint}</span>
                </button>
              )
            })}
          </div>
          {form.logo.source === "custom" && (
            <label className="block">
              <Label>Image link</Label>
              <input className={field} placeholder="https://…/logo.png" value={form.logo.url} onChange={e => set("logo", { url: e.target.value })} />
            </label>
          )}
          {form.logo.source !== "clean" && (
            <div>
              <Label>Shape (for images with a background)</Label>
              <div className="flex gap-1.5">
                {(["none", "rounded", "circle"] as const).map(sh => (
                  <button
                    key={sh}
                    onClick={() => set("logo", { shape: sh })}
                    className={cn("rounded-full border px-3 py-1 text-xs capitalize", form.logo.shape === sh ? "border-brand-400/60 bg-brand-500/15" : "border-white/[0.08] text-white/50")}
                  >
                    {sh === "none" ? "square" : sh}
                  </button>
                ))}
              </div>
            </div>
          )}
        </Section>

        <Section icon={Type} title="Name and description" hint="The name shows next to the logo; the description is used for search engines and link previews.">
          <label className="block">
            <Label>Name</Label>
            <input className={field} maxLength={40} value={form.name} onChange={e => set("name", e.target.value)} />
          </label>
          <label className="block">
            <Label>Description</Label>
            <textarea className={cn(field, "min-h-[70px] resize-y")} maxLength={300} value={form.description} onChange={e => set("description", e.target.value)} />
          </label>
        </Section>

        <Section icon={Sparkles} title="Home page" hint="Wrap words in *stars* to give them the gradient. New lines are kept.">
          <label className="block">
            <Label>Hero title</Label>
            <textarea className={cn(field, "min-h-[80px] resize-y font-mono text-[13px]")} maxLength={160} value={form.hero.title} onChange={e => set("hero", { title: e.target.value })} />
          </label>
          <label className="block">
            <Label>Hero text</Label>
            <textarea className={cn(field, "min-h-[70px] resize-y")} maxLength={400} value={form.hero.subtitle} onChange={e => set("hero", { subtitle: e.target.value })} />
          </label>
          <label className="block">
            <Label>Bottom card, big line</Label>
            <input className={cn(field, "font-mono text-[13px]")} maxLength={120} value={form.cta.title} onChange={e => set("cta", { title: e.target.value })} />
          </label>
          <label className="block">
            <Label>Bottom card, line above</Label>
            <input className={field} maxLength={300} value={form.cta.subtitle} onChange={e => set("cta", { subtitle: e.target.value })} />
          </label>
        </Section>

        <Section icon={Link2} title="Links and footer">
          <label className="block">
            <Label>Invite link</Label>
            <input className={field} value={form.links.invite} onChange={e => set("links", { invite: e.target.value })} />
          </label>
          <label className="block">
            <Label>Support server</Label>
            <input className={field} value={form.links.support} onChange={e => set("links", { support: e.target.value })} />
          </label>
          <label className="block">
            <Label>Footer note (optional)</Label>
            <input className={field} maxLength={200} value={form.footer.note} onChange={e => set("footer", { note: e.target.value })} />
          </label>
        </Section>
      </div>

      {/* Vista previa + guardar */}
      <div className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0b0a10]">
          <div className="flex items-center gap-2 border-b border-white/[0.06] px-4 py-3">
            <Logo size={26} settings={preview} />
            <span className="font-display text-[15px] font-semibold">{form.name || "lowest"}</span>
            <span className="ml-auto rounded-full bg-brand-500 px-2.5 py-1 text-[10px] font-medium">Invite</span>
          </div>
          <div className="px-4 py-6">
            <p className="font-display text-[22px] font-semibold leading-tight tracking-tight">
              <Fancy text={form.hero.title} />
            </p>
            <p className="mt-3 text-[12px] leading-relaxed text-white/50">{form.hero.subtitle}</p>
          </div>
          <div className="border-t border-white/[0.06] px-4 py-4 text-center">
            <p className="font-display text-[15px] font-semibold">
              <Fancy text={form.cta.title} />
            </p>
            <p className="mt-1 text-[11px] text-white/45">{form.cta.subtitle}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={save}
            disabled={busy || !dirty}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand-500 py-2.5 text-sm font-medium hover:bg-brand-400 disabled:opacity-50"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
            Save changes
          </button>
          <button
            title="Undo changes"
            disabled={!dirty}
            onClick={() => saved && setForm(saved)}
            className="grid w-11 place-items-center rounded-xl border border-white/10 text-white/60 hover:text-white disabled:opacity-40"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
        {msg && <p className={cn("text-sm", msg.ok ? "text-emerald-300" : "text-rose-300")}>{msg.text}</p>}
        {saved?.updatedAt && <p className="text-xs text-white/30">Last saved {new Date(saved.updatedAt).toLocaleString()}</p>}
      </div>
    </div>
  )
}
