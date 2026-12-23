"use client"

import { useRef, useState, type CSSProperties, type ReactNode } from "react"
import { Upload, Check } from "lucide-react"
import { Loading, Notice, useSection, useErrorText, dateLocale, type Base } from "./ui"
import { useLocale, useMessages } from "@/components/site/locale"
import { extProfileMessages, type ExtProfileKey } from "@/lib/i18n/areas/extProfile"
import "./profile.css"

type Style = { font_id: number; effect_id: number; colors: number[] }
type Persona = { alias?: string; accent?: string; emoji?: string; footer?: string }
type Values = { nick: string; bio: string; avatar: string | null; banner: string | null; style: Style | null; admins: boolean; persona: Persona }
export type Bot = Values & {
  slot: string; name: string; ready: boolean; editable: boolean; owner: boolean; verified: boolean; joined: string
  defaultAvatar: string; defaultBanner: string | null; defaultName: string; defaultBio: string; previewOnly: boolean
}
export type ProfileData = Base & { bots: Bot[] }
type Save = (changes: unknown) => Promise<string | null>

const fonts = [[11,"gg sans"],[3,"Sakura"],[4,"Jellybean"],[6,"Modern"],[7,"Medieval"],[8,"8Bit"],
  [10,"Vampyre"],[12,"Tempo"],[13,"Monkey Bars"],[14,"Mainframe"],[15,"Headbang"],[16,"Journal"]] as const
const effects = ["Solid", "Gradient", "Neon", "Toon", "Pop"]
const palette = [0xffffff, 0xb69aff, 0x818cf8, 0x38bdf8, 0x34d399, 0xfcd34d, 0xfb7185, 0xf472b6]
// Discord's own default colours for each effect, in the order of `effects`.
const defaults = [[0xffffff], [2797222, 16762000], [6888941], [0xf42098], [1036166]]
const standard = { font_id: 11, effect_id: 1, colors: [0xffffff] }
const hex = (v: number) => `#${v.toString(16).padStart(6, "0")}`

const focus = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400/60"
const seg = (on: boolean) => `rounded-lg px-3 py-1.5 text-xs font-medium transition ${focus} ${on ? "bg-white/[.08] text-[#e4e4e8]" : "text-[#7d7d85] hover:text-[#c8c8cd]"}`
const tile = (on: boolean) => `flex flex-col items-center justify-center rounded-xl border px-2 py-4 text-center cursor-pointer transition ${focus} ${on ? "border-[#8b6cd6] bg-[rgba(139,108,214,.12)]" : "border-white/[.08] bg-[#101014] hover:border-white/20 hover:bg-[#15151a]"}`
const ghost = `inline-flex items-center justify-center gap-1.5 rounded-full border border-white/15 bg-transparent px-4 py-1.5 text-[13px] font-medium text-[#e3e5e8] transition hover:border-white/30 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 ${focus}`
const primary = `inline-flex items-center justify-center rounded-full bg-brand-500 px-4 py-1.5 text-[13px] font-medium text-white transition hover:bg-brand-400 disabled:opacity-50 ${focus}`
const field = `w-full rounded-[10px] border border-white/[.08] bg-[#0b0b0e] px-3 py-2 text-sm text-[#f2f3f5] outline-none transition placeholder:text-[#8a8f97] focus:border-brand-400/70 disabled:opacity-50`
const checker = { backgroundImage: "conic-gradient(#3a3a40 25%,#202024 0 50%,#3a3a40 0 75%,#202024 0)", backgroundSize: "8px 8px" }
const gg = `"gg sans","Noto Sans","Helvetica Neue",Helvetica,Arial,sans-serif`

// Colour shades, computed the same way Discord does (HSL).
function shades(v: number) {
  const [r, g, b] = [v >> 16, v >> 8, v].map(x => (x & 255) / 255)
  const max = Math.max(r, g, b), d = max - Math.min(r, g, b), l = max - d / 2
  const sat = d ? d / (1 - Math.abs(2 * l - 1)) : 0
  const h = !d ? 0 : 60 * (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4)
  const hsl = (light: number, s = sat) => `hsl(${h} ${Math.min(1, s) * 100}% ${Math.min(1, Math.max(0, light)) * 100}%)`
  return {
    "--dns-main": hex(v), "--dns-light1": hsl(1.2 * l), "--dns-light2": hsl(1.6 * l), "--dns-dark2": hsl(.2 * l),
    "--dns-toon-stroke": hsl(Math.max(.12, .4 * l)), "--dns-neon-stroke": hsl(Math.min(.6, l + .1), 1.2 * sat),
  }
}

function Name({ text, look: { font_id, effect_id, colors }, className = "" }: { text: string; look: Style; className?: string }) {
  const stops = effect_id === 2 && { "--dns-stops": `${hex(colors[0])} 10%, ${hex(colors[1] ?? colors[0])} 90%` }
  return <span className={`dns dns-f${font_id} ${className}`} style={{ ...shades(colors[0]), ...stops } as CSSProperties}>
    <span className={`dns-${effects[effect_id - 1]?.toLowerCase() ?? "solid"}`} data-name={text}>{text}</span>
  </span>
}

function Box({ title, hint, foot, children }: { title: string; hint?: string; foot?: string; children: ReactNode }) {
  return <section className="rounded-[20px] border border-white/[.06] bg-[#0e0e11] p-2">
    <div className="px-4 pt-3 pb-3">
      <h2 className="text-[15px] font-semibold text-[#f2f3f5]">{title}</h2>
      {hint && <p className="mt-0.5 text-[13px] text-[#a0a4ab]">{hint}</p>}
    </div>
    <div className="divide-y divide-white/[.06] rounded-2xl border border-white/[.06] bg-[#09090b] p-5 sm:p-6">{children}</div>
    {foot && <p className="px-4 pt-3 pb-2 text-xs text-[#8a8f97]">{foot}</p>}
  </section>
}

function Line({ title, hint, children, stack, flush }: { title: string; hint?: string; children?: ReactNode; stack?: boolean; flush?: boolean }) {
  return <div className={`flex gap-4 ${flush ? "" : "py-6 first:pt-0 last:pb-0"} ${stack ? "flex-col" : "flex-col sm:flex-row sm:items-center sm:justify-between sm:gap-6"}`}>
    <div className="min-w-0 sm:max-w-[55%]">
      <p className="text-sm font-semibold text-[#f2f3f5]">{title}</p>
      {hint && <p className="mt-1 text-[13px] leading-relaxed text-[#a0a4ab]">{hint}</p>}
    </div>
    {children !== undefined && <div className={stack ? "min-w-0" : "flex min-w-0 shrink-0 items-center gap-3 sm:justify-end"}>{children}</div>}
  </div>
}

function Toggle({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return <button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled} onClick={() => onChange(!checked)}
    className={`relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-50 ${focus} ${checked ? "bg-brand-500" : "bg-white/15"}`}>
    <span className={`absolute top-[3px] size-[18px] rounded-full bg-white transition-all ${checked ? "left-[23px]" : "left-[3px]"}`}/>
  </button>
}

function ColourInput({ label, value, set }: { label: string; value: number | null; set: (c: number) => void }) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState<string | null>(null)
  const t = useMessages(extProfileMessages)
  const shown = text ?? (value === null ? "" : hex(value))
  return <div className="relative w-full max-w-[200px]" onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) { setOpen(false); setText(null) } }}>
    <div className="flex items-center gap-2.5 rounded-[10px] border border-white/[.08] bg-[#0b0b0e] py-1.5 pr-3 pl-2 transition focus-within:border-brand-400/70">
      <button type="button" aria-label={t("presets", { label })} aria-expanded={open} onClick={() => setOpen(o => !o)} className={`size-6 shrink-0 overflow-hidden rounded-md border border-white/10 ${focus}`} style={checker}>
        {value !== null && <span className="block size-full" style={{ backgroundColor: hex(value) }}/>}
      </button>
      <input aria-label={label} className="min-w-0 flex-1 bg-transparent font-mono text-[13px] text-[#f2f3f5] outline-none placeholder:font-sans placeholder:text-[#a0a4ab]" placeholder={label} maxLength={7} value={shown}
        onFocus={() => setOpen(true)} onChange={e => { const next = e.target.value; setText(next); if (/^#?[0-9a-f]{6}$/i.test(next)) set(parseInt(next.replace("#", ""), 16)) }}/>
    </div>
    {open && <div className="absolute top-full left-0 z-20 mt-2 flex w-[216px] flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-[#0e0e11] p-3 shadow-2xl">
      {palette.map(color => <button key={color} type="button" aria-label={`${label}: ${hex(color)}`} className={`grid size-6 place-items-center rounded-full text-black ring-1 ring-white/15 transition hover:scale-110 ${focus}`} style={{ backgroundColor: hex(color) }} onClick={() => { setText(null); set(color) }}>{color === value && <Check size={13}/>}</button>)}
      <input aria-label={t("custom", { label })} type="color" className="size-6 cursor-pointer rounded border-0 bg-transparent p-0" value={hex(value ?? 0xffffff)} onChange={e => { setText(null); set(parseInt(e.target.value.slice(1),16)) }}/>
    </div>}
  </div>
}

function Styles({ value, change }: { value: Style | null; change: (s: Style | null) => void }) {
  const t = useMessages(extProfileMessages)
  const s = value || standard
  const coloured = !!value && value.colors[0] !== (defaults[value.effect_id - 1] ?? standard.colors)[0]
  const update = (patch: Partial<Style>) => {
    const next = { ...s, ...patch }
    const own = defaults[next.effect_id - 1] ?? standard.colors
    if (patch.effect_id && !coloured) next.colors = own
    next.colors = next.effect_id === 2 ? [next.colors[0], next.colors[1] ?? own[1]] : [next.colors[0]]
    change(JSON.stringify(next) === JSON.stringify(standard) ? null : next)
  }
  return <Box title={t("style.title")} foot={t("style.foot")}>
    <Line title={t("font")} hint={t("font.hint")} stack>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">{fonts.map(([id, name]) => {
        const on = s.font_id === id
        return <button key={id} type="button" aria-pressed={on} className={`${tile(on)} group min-h-[78px]`} onClick={() => update({ font_id: id })}>
          <span className="block max-w-full text-xl leading-7 whitespace-nowrap" style={{ color: "#d2d5da" }}><span className={`dns dns-f${id}`}>lowest</span></span>
          <span className="mt-1 block max-w-full truncate text-xs text-[#9aa0a8]">{name}</span>
        </button>})}</div>
    </Line>
    <Line title={t("effect")} hint={t("effect.hint")} stack>
      <div className="flex flex-wrap gap-3">{effects.map((name, i) => {
        const on = s.effect_id === i+1
        return <button key={name} type="button" aria-pressed={on} className={`${tile(on)} group h-[78px] w-[95px]`} onClick={() => update({ effect_id: i+1 })}>
          <Name text="lowest" className="text-xl leading-7 whitespace-nowrap" look={{ font_id: s.font_id, effect_id: i+1, colors: coloured ? [s.colors[0], s.colors[1] ?? s.colors[0]] : defaults[i] }}/>
          <span className="mt-1 block text-xs text-[#9aa0a8]">{t(`effect.${name}` as ExtProfileKey)}</span>
        </button>})}</div>
    </Line>
    <Line title={t("color")} hint={t("color.hint")} stack>
      <div className="flex flex-wrap gap-3">
        {s.colors.map((v, i) => <ColourInput key={i} label={t(i ? "color.second" : "color.effect")} value={coloured || i ? v : null}
          set={color => update({ colors: s.colors.map((x,j) => i === j ? color : x) })}/>)}
      </div>
    </Line>
    <Line title={t("style.reset")} hint={t("style.resetHint")}><button type="button" className={ghost} onClick={() => change(null)}>{t("reset")}</button></Line>
  </Box>
}

function picture(url: string | null): CSSProperties {
  return url && /^(https:\/\/|data:image\/)[^\s"\\]+$/i.test(url) ? { backgroundImage: `url("${url}")` } : {}
}

function Media({ avatar, value, fallback, change }: { avatar: boolean; value: string | null; fallback: string | null; change: (v: string | null) => void }) {
  const ref = useRef<HTMLInputElement>(null)
  const [error, report] = useState<ExtProfileKey | "">("")
  const t = useMessages(extProfileMessages)
  const label = t(avatar ? "avatar" : "banner")
  async function upload(file?: File) {
    if (!file) return
    if (!/^image\/(png|jpeg|webp|gif)$/.test(file.type) || file.size > 8388608) return report("media.file")
    const reader = new FileReader()
    reader.onload = async () => {
      const img = new Image()
      img.src = String(reader.result)
      try { await img.decode(); report(""); change(img.src) } catch { report("media.image") }
    }
    reader.onerror = () => report("media.read")
    reader.readAsDataURL(file)
  }
  return <div className="space-y-4 py-6 first:pt-0 last:pb-0" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); if (!ref.current?.matches(":disabled")) void upload(e.dataTransfer.files[0]) }}>
    <Line flush title={label} hint={t(avatar ? "media.avatarHint" : "media.bannerHint")}>
      <div className={`shrink-0 bg-brand-500/30 bg-cover bg-center ring-1 ring-white/10 ${avatar ? "size-10 rounded-full" : "h-10 w-32 rounded-lg"}`} style={picture(value || fallback)}/>
      <span className="hidden text-xs text-[#6c6c74] md:inline">{t(value ? "media.custom" : "media.default")}</span>
      <input ref={ref} hidden type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={e => { void upload(e.target.files?.[0]); e.target.value = "" }}/>
      <button type="button" className={ghost} onClick={() => ref.current?.click()}><Upload size={13}/>{t("upload")}</button>
      {value && <button type="button" className={ghost} onClick={() => { report(""); change(null) }}>{t("remove")}</button>}
    </Line>
    <div>
      <input aria-label={t("url", { label })} className={field} maxLength={2048} placeholder={t("url.placeholder")} value={value?.startsWith("data:") ? "" : value || ""} onChange={e => { report(""); change(e.target.value || null) }}/>
      {error && <p role="alert" className="mt-2 text-xs text-rose-300">{t(error)}</p>}
    </div>
  </div>
}

function Preview({ bot, v }: { bot: Bot; v: Values }) {
  const p = v.persona
  const t = useMessages(extProfileMessages)
  const locale = useLocale()
  const ring = "border-[6px] border-[#111214]"
  const label = "text-xs font-bold tracking-wide text-[#b5bac1] uppercase"
  return <div className="w-full overflow-hidden rounded-lg bg-[#111214] text-[#dbdee1] shadow-[0_8px_16px_rgba(0,0,0,.45)] ring-1 ring-[#1e1f22] ring-inset" style={{ fontFamily: gg }}>
    <div className="h-[105px] bg-cover bg-center" style={{ backgroundColor: p.accent || "#7c5bc9", ...picture(v.banner || bot.defaultBanner) }}/>
    <div className="px-4 pb-4">
      <div className={`relative -mt-[46px] size-[92px] rounded-full ${ring} bg-brand-500 bg-cover bg-center`} style={picture(v.avatar || bot.defaultAvatar)}></div>
      <div className="mt-2 rounded-lg bg-[#232428] p-3">
        <p className="group text-xl leading-6 font-bold break-words text-[#f2f3f5]"><Name text={v.nick || bot.defaultName} look={v.style || standard}/></p>
        <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-sm text-[#b5bac1]">
          <span className="break-all">{bot.defaultName.toLowerCase().replace(/\s+/g, "")}</span>
          <span className="inline-flex items-center rounded-[3px] bg-[#5865f2] px-1.5 text-[10px] leading-[15px] font-semibold tracking-wide text-white uppercase">{bot.verified && "✓ "}App</span>
        </p>
        <div className="my-3 h-px bg-[#3f4147]"/>
        <p className={label}>{t("preview.about")}</p>
        <div className="mt-1 text-sm leading-[18px] whitespace-pre-wrap break-words text-[#dbdee1]">{(v.bio || bot.defaultBio).split(/(\*\*.+?\*\*|`[^`]+`|\*[^*]+\*)/g).map((part,i) =>
          i%2 === 0 ? part : part.startsWith("**") ? <strong key={i}>{part.slice(2,-2)}</strong> : part.startsWith("`") ? <code key={i} className="rounded bg-[#1e1f22] px-1">{part.slice(1,-1)}</code> : <em key={i}>{part.slice(1,-1)}</em>)}</div>
        <p className={`${label} mt-3`}>{t("preview.since")}</p>
        <p className="mt-1 text-sm text-[#dbdee1]">{bot.joined && new Date(bot.joined).toLocaleDateString(dateLocale(locale), { dateStyle: "medium" })}</p>
      </div>
      {bot.slot === "main" && <div className="mt-3 rounded-lg border-l-4 bg-[#232428] p-3 text-xs break-words" style={{ borderColor: p.accent || "#916de3" }}>
        <b>{p.emoji} {p.alias || v.nick || bot.defaultName}</b><p className="text-[#b5bac1]">{t("preview.playing")}</p><small className="text-[#80848e]">{p.footer}</small>
      </div>}
    </div>
  </div>
}

function Counter({ n, max }: { n: number; max: number }) {
  return <span className="text-xs text-[#6c6c74] tabular-nums">{n} / {max}</span>
}

export function ProfileView({ data, save, error, reload }: { data: ProfileData | null; save: Save; error: string | null; reload: () => void }) {
  const [slot, choose] = useState("main")
  const [tab, select] = useState<"Profile" | "Persona" | "AutoPFP">("Profile")
  const [draft, set] = useState<Partial<Values>>({})
  const [busy, wait] = useState(false)
  const [status, report] = useState("")
  const [current, showCurrent] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const t = useMessages(extProfileMessages)
  const errorText = useErrorText()
  if (!data) return <Loading error={error} retry={reload}/>
  const bot = data.bots.find(b => b.slot === slot)!
  const v = { ...bot, ...draft }
  const dirty = Object.keys(draft).length > 0
  const edit = (fields: Partial<Values>) => {
    set(prev => Object.fromEntries(Object.entries({ ...prev, ...fields }).filter(([k,x]) => {
      const old = bot[k as keyof Values]
      return x !== old && (typeof x !== "object" || JSON.stringify(x) !== JSON.stringify(old))
    })))
    showCurrent(false); report("")
  }
  const discard = () => { set({}); report(""); showCurrent(false) }
  const reset = () => {
    if (!confirm(t(slot === "main" ? "resetConfirmMain" : "resetConfirm", { name: bot.name }))) return
    set({ nick: "", bio: "", avatar: null, banner: null, style: null, ...(slot === "main" && { persona: {} }), ...(bot.owner && { admins: true }) })
    showCurrent(false); report("")
  }
  const apply = async () => {
    wait(true)
    const issue = await save({ slot, ...draft })
    wait(false); dialog.current?.close()
    if (!issue) discard()
    report(issue || "Changes saved.")
  }
  const persona = (fields: Persona) => edit({ persona: { ...v.persona, ...fields } })
  return <div className="mx-auto w-full max-w-[1100px] space-y-6 pb-24">
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight text-[#e4e4e8]">{t("title")}</h1>
        <p className="mt-1 text-sm text-[#7d7d85]">{t("subtitle")}</p>
      </div>
      {data.bots.length > 1 && <div role="group" aria-label={t("botGroup")} className="flex flex-wrap gap-0.5 rounded-xl border border-white/[.06] bg-[#0e0e11] p-0.5">{data.bots.map(b =>
        <button key={b.slot} type="button" aria-pressed={slot === b.slot} disabled={busy} className={seg(slot === b.slot)} onClick={() => {
          if (b.slot !== slot && (!dirty || confirm(t("switchConfirm")))) { discard(); choose(b.slot) }
        }}>{b.name}</button>)}</div>}
    </header>
    <div role="tablist" aria-label={t("sections")} className="flex w-fit gap-1">{(["Profile","Persona","AutoPFP"] as const).map(id =>
      <button key={id} role="tab" aria-selected={tab === id} className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${focus} ${tab === id ? "bg-white/[.08] text-[#e4e4e8]" : "text-[#7d7d85] hover:text-[#c8c8cd]"}`} onClick={() => select(id)}>{t(`tab.${id}`)}</button>)}</div>
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="order-2 min-w-0 space-y-4 lg:order-1">
        {!bot.ready && <Notice tone="warn">{t("offline")} <button type="button" className={`${ghost} ml-2`} onClick={reload}>{t("retry")}</button></Notice>}
        {bot.ready && !bot.editable && <Notice>{t("ownerEdit")}</Notice>}
        {tab === "AutoPFP" ? <Box title="AutoPFP" hint={t("autopfp.hint")}><Line title={t("autopfp.posts")}><span className="rounded-full bg-white/10 px-3 py-1 text-xs">{t("soon")}</span></Line></Box> :
          bot.defaultName && <fieldset key={slot} disabled={busy || !bot.editable} className="min-w-0 space-y-4">
            {tab === "Persona" ? slot !== "main" ? <Notice>{t("persona.switch")}</Notice> :
              <Box title={t("persona")} hint={t("persona.hint")}>
                {(["alias","emoji","footer"] as const).map(k => <Line key={k} title={t(`persona.${k}`)}>
                  <div className="w-full sm:w-60"><input aria-label={t(`field.${k}`)} className={field} value={v.persona[k] || ""} maxLength={{ alias: 32, emoji: 16, footer: 100 }[k]} onChange={e => persona({ [k]: e.target.value })}/></div>
                </Line>)}
                <Line title={t("accent")}><input aria-label={t("accent")} type="color" className="h-8 w-12 cursor-pointer rounded bg-transparent" value={v.persona.accent || "#916de3"} onChange={e => persona({ accent: e.target.value })}/></Line>
                <Line title={t("persona.reset")}><button type="button" className={ghost} onClick={() => edit({ persona: {} })}>{t("reset")}</button></Line>
              </Box> : <>
              <Box title={t("identity")}>
                <Line title={t("displayName")} hint={t("displayName.hint", { name: bot.defaultName })}>
                  <div className="w-full sm:w-60"><input aria-label={t("displayName")} className={field} value={v.nick} maxLength={32} placeholder={bot.defaultName} onChange={e => edit({ nick: e.target.value })}/></div>
                </Line>
                <Line title={t("about")} hint={t("about.hint")} stack>
                  <textarea aria-label={t("about")} className={`${field} min-h-28 resize-y`} value={v.bio} maxLength={190} placeholder={bot.defaultBio} onChange={e => edit({ bio: e.target.value })}/>
                  <div className="mt-2 flex items-center justify-between">
                    <button type="button" className={ghost} onClick={() => !bot.bio ? set(prev => ({ ...prev, bio: "" })) : edit({ bio: "" })}>{t("reset")}</button>
                    <Counter n={v.bio.length} max={190}/>
                  </div>
                </Line>
              </Box>
              <Styles value={v.style} change={style => edit({ style })}/>
              <Box title={t("media.title")}>
                <Media avatar value={v.avatar} fallback={bot.defaultAvatar} change={avatar => edit({ avatar })}/>
                <Media avatar={false} value={v.banner} fallback={bot.defaultBanner} change={banner => edit({ banner })}/>
              </Box>
              <Box title={t("access.title")}>
                <Line title={t("access.admins")} hint={t("access.hint")}>
                  <Toggle checked={v.admins} disabled={!bot.owner} label={t("access.admins")} onChange={admins => edit({ admins })}/>
                </Line>
              </Box>
              <div className="flex justify-end"><button type="button" className={`${ghost} !text-rose-300/80`} onClick={reset}>{t("resetAll")}</button></div>
            </>}
          </fieldset>}
      </div>
      {bot.defaultName && <aside className="order-1 w-full max-w-sm min-w-0 space-y-3 lg:max-w-none lg:sticky lg:top-20 lg:order-2">
        <div className="flex items-center justify-between gap-2"><b className="text-[11px] font-semibold tracking-widest text-[#6c6c74]">{t("live")}</b>
          {dirty && <div className="flex gap-0.5 rounded-xl border border-white/[.06] bg-[#0e0e11] p-0.5"><button type="button" className={seg(current)} onClick={() => showCurrent(true)}>{t("current")}</button><button type="button" className={seg(!current)} onClick={() => showCurrent(false)}>{t("new")}</button></div>}
        </div>
        <Preview bot={bot} v={current ? bot : v}/>
        <p className="text-xs text-[#6c6c74]">{t("how", { name: bot.name })}</p>
        {bot.previewOnly && <Notice tone="warn">{t("previewOnly")}</Notice>}
      </aside>}
    </div>
    {(dirty || status) && <div className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center px-4">
      <div className="pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-2xl border border-white/[.08] bg-[#0e0e11]/95 py-2 pr-2 pl-4 text-[13px] text-[#b4b4bc] shadow-2xl backdrop-blur">
        <span role="status" className="mr-auto min-w-0 truncate">{status ? errorText(status) : t("unsaved")}</span>
        {dirty && <><button type="button" className={ghost} disabled={busy} onClick={discard}>{t("discard")}</button><button type="button" className={primary} disabled={busy || !bot.editable} onClick={() => dialog.current?.showModal()}>{t("save")}</button></>}
      </div>
    </div>}
    <dialog ref={dialog} onCancel={e => { if (busy) e.preventDefault() }} className="m-auto max-h-[90dvh] w-[min(94vw,720px)] space-y-5 overflow-auto rounded-2xl border border-white/[.08] bg-[#0e0e11] p-6 text-[#d0d0d5] backdrop:bg-black/75">
      <h2 className="text-lg font-semibold">{t("apply", { name: bot.name })}</h2>
      {dirty && <div className="grid gap-4 sm:grid-cols-2">{[bot,v].map((item,i) => <div key={i} className="min-w-0 space-y-2">
        <b className="text-sm">{t(i ? "new" : "current")}</b><Preview bot={bot} v={item}/><p className="text-xs text-white/60">{t(item.admins ? "managers" : "ownerOnly")}</p>
      </div>)}</div>}
      <div className="flex justify-end gap-2"><button type="button" className={ghost} disabled={busy} onClick={() => dialog.current?.close()}>{t("cancel")}</button>
        <button type="button" className={primary} disabled={busy} onClick={apply}>{t(busy ? "saving" : "confirm")}</button></div>
    </dialog>
  </div>
}

export function Profile({ guildId }: { guildId: string }) {
  const { data, save, error, reload } = useSection<ProfileData>(guildId, "profile")
  return <ProfileView data={data} save={save} error={error} reload={reload}/>
}
