"use client"

import { useRef, useState, type CSSProperties, type ReactNode } from "react"
import { Upload, Check } from "lucide-react"
import { Loading, Notice, useSection, type Base } from "./ui"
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
  const shown = text ?? (value === null ? "" : hex(value))
  return <div className="relative w-full max-w-[200px]" onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) { setOpen(false); setText(null) } }}>
    <div className="flex items-center gap-2.5 rounded-[10px] border border-white/[.08] bg-[#0b0b0e] py-1.5 pr-3 pl-2 transition focus-within:border-brand-400/70">
      <button type="button" aria-label={`${label} presets`} aria-expanded={open} onClick={() => setOpen(o => !o)} className={`size-6 shrink-0 overflow-hidden rounded-md border border-white/10 ${focus}`} style={checker}>
        {value !== null && <span className="block size-full" style={{ backgroundColor: hex(value) }}/>}
      </button>
      <input aria-label={label} className="min-w-0 flex-1 bg-transparent font-mono text-[13px] text-[#f2f3f5] outline-none placeholder:font-sans placeholder:text-[#a0a4ab]" placeholder={label} maxLength={7} value={shown}
        onFocus={() => setOpen(true)} onChange={e => { const t = e.target.value; setText(t); if (/^#?[0-9a-f]{6}$/i.test(t)) set(parseInt(t.replace("#", ""), 16)) }}/>
    </div>
    {open && <div className="absolute top-full left-0 z-20 mt-2 flex w-[216px] flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-[#0e0e11] p-3 shadow-2xl">
      {palette.map(color => <button key={color} type="button" aria-label={`${label}: ${hex(color)}`} className={`grid size-6 place-items-center rounded-full text-black ring-1 ring-white/15 transition hover:scale-110 ${focus}`} style={{ backgroundColor: hex(color) }} onClick={() => { setText(null); set(color) }}>{color === value && <Check size={13}/>}</button>)}
      <input aria-label={`Custom ${label}`} type="color" className="size-6 cursor-pointer rounded border-0 bg-transparent p-0" value={hex(value ?? 0xffffff)} onChange={e => { setText(null); set(parseInt(e.target.value.slice(1),16)) }}/>
    </div>}
  </div>
}

function Styles({ value, change }: { value: Style | null; change: (s: Style | null) => void }) {
  const s = value || standard
  const coloured = !!value && value.colors[0] !== (defaults[value.effect_id - 1] ?? standard.colors)[0]
  const update = (patch: Partial<Style>) => {
    const next = { ...s, ...patch }
    const own = defaults[next.effect_id - 1] ?? standard.colors
    if (patch.effect_id && !coloured) next.colors = own
    next.colors = next.effect_id === 2 ? [next.colors[0], next.colors[1] ?? own[1]] : [next.colors[0]]
    change(JSON.stringify(next) === JSON.stringify(standard) ? null : next)
  }
  return <Box title="Display name style" foot="Discord may ignore experimental bot styles. Unconfirmed styles are saved for preview only.">
    <Line title="Font" hint="The typeface Discord draws lowest’s name in." stack>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">{fonts.map(([id, name]) => {
        const on = s.font_id === id
        return <button key={id} type="button" aria-pressed={on} className={`${tile(on)} group min-h-[78px]`} onClick={() => update({ font_id: id })}>
          <span className="block max-w-full text-xl leading-7 whitespace-nowrap" style={{ color: "#d2d5da" }}><span className={`dns dns-f${id}`}>lowest</span></span>
          <span className="mt-1 block max-w-full truncate text-xs text-[#9aa0a8]">{name}</span>
        </button>})}</div>
    </Line>
    <Line title="Effect" hint="How the name is coloured. Hover one to see it move." stack>
      <div className="flex flex-wrap gap-3">{effects.map((name, i) => {
        const on = s.effect_id === i+1
        return <button key={name} type="button" aria-pressed={on} className={`${tile(on)} group h-[78px] w-[95px]`} onClick={() => update({ effect_id: i+1 })}>
          <Name text="lowest" className="text-xl leading-7 whitespace-nowrap" look={{ font_id: s.font_id, effect_id: i+1, colors: coloured ? [s.colors[0], s.colors[1] ?? s.colors[0]] : defaults[i] }}/>
          <span className="mt-1 block text-xs text-[#9aa0a8]">{name}</span>
        </button>})}</div>
    </Line>
    <Line title="Colour" hint="Pick a preset or your own. Without one, the effect uses its own colour." stack>
      <div className="flex flex-wrap gap-3">
        {s.colors.map((v, i) => <ColourInput key={i} label={i ? "Second colour" : "Effect colour"} value={coloured || i ? v : null}
          set={color => update({ colors: s.colors.map((x,j) => i === j ? color : x) })}/>)}
      </div>
    </Line>
    <Line title="Reset style" hint="Back to the default font with no effect or colour."><button type="button" className={ghost} onClick={() => change(null)}>Reset</button></Line>
  </Box>
}

function picture(url: string | null): CSSProperties {
  return url && /^(https:\/\/|data:image\/)[^\s"\\]+$/i.test(url) ? { backgroundImage: `url("${url}")` } : {}
}

function Media({ avatar, value, fallback, change }: { avatar: boolean; value: string | null; fallback: string | null; change: (v: string | null) => void }) {
  const ref = useRef<HTMLInputElement>(null)
  const [error, report] = useState("")
  const label = avatar ? "Avatar" : "Banner"
  async function upload(file?: File) {
    if (!file) return
    if (!/^image\/(png|jpeg|webp|gif)$/.test(file.type) || file.size > 8388608) return report("Choose a supported file up to 8 MB.")
    const reader = new FileReader()
    reader.onload = async () => {
      const img = new Image()
      img.src = String(reader.result)
      try { await img.decode(); report(""); change(img.src) } catch { report("Cannot read this image.") }
    }
    reader.onerror = () => report("Cannot read this file.")
    reader.readAsDataURL(file)
  }
  return <div className="space-y-4 py-6 first:pt-0 last:pb-0" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); if (!ref.current?.matches(":disabled")) void upload(e.dataTransfer.files[0]) }}>
    <Line flush title={label} hint={`${avatar ? "Square" : "16:5"} · Centre crop · PNG, JPEG, WebP or GIF up to 8 MB`}>
      <div className={`shrink-0 bg-brand-500/30 bg-cover bg-center ring-1 ring-white/10 ${avatar ? "size-10 rounded-full" : "h-10 w-32 rounded-lg"}`} style={picture(value || fallback)}/>
      <span className="hidden text-xs text-[#6c6c74] md:inline">{value ? "Custom image" : "Using lowest’s default"}</span>
      <input ref={ref} hidden type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={e => { void upload(e.target.files?.[0]); e.target.value = "" }}/>
      <button type="button" className={ghost} onClick={() => ref.current?.click()}><Upload size={13}/>Upload</button>
      {value && <button type="button" className={ghost} onClick={() => { report(""); change(null) }}>Remove</button>}
    </Line>
    <div>
      <input aria-label={`${label} URL`} className={field} maxLength={2048} placeholder="Or paste an HTTPS image URL" value={value?.startsWith("data:") ? "" : value || ""} onChange={e => { report(""); change(e.target.value || null) }}/>
      {error && <p role="alert" className="mt-2 text-xs text-rose-300">{error}</p>}
    </div>
  </div>
}

function Preview({ bot, v }: { bot: Bot; v: Values }) {
  const p = v.persona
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
        <p className={label}>About Me</p>
        <div className="mt-1 text-sm leading-[18px] whitespace-pre-wrap break-words text-[#dbdee1]">{(v.bio || bot.defaultBio).split(/(\*\*.+?\*\*|`[^`]+`|\*[^*]+\*)/g).map((t,i) =>
          i%2 === 0 ? t : t.startsWith("**") ? <strong key={i}>{t.slice(2,-2)}</strong> : t.startsWith("`") ? <code key={i} className="rounded bg-[#1e1f22] px-1">{t.slice(1,-1)}</code> : <em key={i}>{t.slice(1,-1)}</em>)}</div>
        <p className={`${label} mt-3`}>Member Since</p>
        <p className="mt-1 text-sm text-[#dbdee1]">{bot.joined && new Date(bot.joined).toLocaleDateString("en-US", { dateStyle: "medium" })}</p>
      </div>
      {bot.slot === "main" && <div className="mt-3 rounded-lg border-l-4 bg-[#232428] p-3 text-xs break-words" style={{ borderColor: p.accent || "#916de3" }}>
        <b>{p.emoji} {p.alias || v.nick || bot.defaultName}</b><p className="text-[#b5bac1]">Now playing</p><small className="text-[#80848e]">{p.footer}</small>
      </div>}
    </div>
  </div>
}

function Counter({ n, max }: { n: number; max: number }) {
  return <span className="text-xs text-[#6c6c74] tabular-nums">{n} / {max}</span>
}

export function ProfileView({ data, save, error, reload }: { data: ProfileData | null; save: Save; error: string | null; reload: () => void }) {
  const [slot, choose] = useState("main")
  const [tab, select] = useState("Profile")
  const [draft, set] = useState<Partial<Values>>({})
  const [busy, wait] = useState(false)
  const [status, report] = useState("")
  const [current, showCurrent] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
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
    if (!confirm(`Reset ${bot.name}’s profile${slot === "main" ? " and persona" : ""}? Review the draft before saving.`)) return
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
        <h1 className="text-2xl font-semibold tracking-tight text-[#e4e4e8]">Bot profile</h1>
        <p className="mt-1 text-sm text-[#7d7d85]">How lowest looks in this server, and the channels it posts profile pictures to.</p>
      </div>
      {data.bots.length > 1 && <div role="group" aria-label="Bot" className="flex flex-wrap gap-0.5 rounded-xl border border-white/[.06] bg-[#0e0e11] p-0.5">{data.bots.map(b =>
        <button key={b.slot} type="button" aria-pressed={slot === b.slot} disabled={busy} className={seg(slot === b.slot)} onClick={() => {
          if (b.slot !== slot && (!dirty || confirm("Discard unsaved changes and switch bots?"))) { discard(); choose(b.slot) }
        }}>{b.name}</button>)}</div>}
    </header>
    <div role="tablist" aria-label="Sections" className="flex w-fit gap-1">{["Profile","Persona","AutoPFP"].map(t =>
      <button key={t} role="tab" aria-selected={tab === t} className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${focus} ${tab === t ? "bg-white/[.08] text-[#e4e4e8]" : "text-[#7d7d85] hover:text-[#c8c8cd]"}`} onClick={() => select(t)}>{t}</button>)}</div>
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="order-2 min-w-0 space-y-4 lg:order-1">
        {!bot.ready && <Notice tone="warn">Bot offline or unavailable. <button type="button" className={`${ghost} ml-2`} onClick={reload}>Retry</button></Notice>}
        {bot.ready && !bot.editable && <Notice>Only the server owner can edit this profile.</Notice>}
        {tab === "AutoPFP" ? <Box title="AutoPFP" hint="Coming soon — automatic avatar and banner posts are unavailable."><Line title="Automatic posts"><span className="rounded-full bg-white/10 px-3 py-1 text-xs">Coming soon</span></Line></Box> :
          bot.defaultName && <fieldset key={slot} disabled={busy || !bot.editable} className="min-w-0 space-y-4">
            {tab === "Persona" ? slot !== "main" ? <Notice>Switch to lowest to customize music cards. Auxiliary bots do not send these cards.</Notice> :
              <Box title="Persona" hint="Used on lowest’s music player cards in this server. Leave blank for defaults.">
                {(["alias","emoji","footer"] as const).map(k => <Line key={k} title={{ alias: "Message display name", emoji: "Brand emoji", footer: "Footer text" }[k]}>
                  <div className="w-full sm:w-60"><input aria-label={k} className={field} value={v.persona[k] || ""} maxLength={{ alias: 32, emoji: 16, footer: 100 }[k]} onChange={e => persona({ [k]: e.target.value })}/></div>
                </Line>)}
                <Line title="Accent colour"><input aria-label="Accent colour" type="color" className="h-8 w-12 cursor-pointer rounded bg-transparent" value={v.persona.accent || "#916de3"} onChange={e => persona({ accent: e.target.value })}/></Line>
                <Line title="Reset persona"><button type="button" className={ghost} onClick={() => edit({ persona: {} })}>Reset</button></Line>
              </Box> : <>
              <Box title="Identity">
                <Line title="Display name" hint={`Leave empty to use ${bot.defaultName}.`}>
                  <div className="w-full sm:w-60"><input aria-label="Display name" className={field} value={v.nick} maxLength={32} placeholder={bot.defaultName} onChange={e => edit({ nick: e.target.value })}/></div>
                </Line>
                <Line title="About me" hint="Markdown supported. Existing bios may be hidden by Discord." stack>
                  <textarea aria-label="About me" className={`${field} min-h-28 resize-y`} value={v.bio} maxLength={190} placeholder={bot.defaultBio} onChange={e => edit({ bio: e.target.value })}/>
                  <div className="mt-2 flex items-center justify-between">
                    <button type="button" className={ghost} onClick={() => !bot.bio ? set(prev => ({ ...prev, bio: "" })) : edit({ bio: "" })}>Reset</button>
                    <Counter n={v.bio.length} max={190}/>
                  </div>
                </Line>
              </Box>
              <Styles value={v.style} change={style => edit({ style })}/>
              <Box title="Avatar and banner">
                <Media avatar value={v.avatar} fallback={bot.defaultAvatar} change={avatar => edit({ avatar })}/>
                <Media avatar={false} value={v.banner} fallback={bot.defaultBanner} change={banner => edit({ banner })}/>
              </Box>
              <Box title="Who can edit">
                <Line title="Administrators can edit" hint="Allow Manage Server or Administrator. When off, only the owner can edit. Only the owner can change this.">
                  <Toggle checked={v.admins} disabled={!bot.owner} label="Administrators can edit" onChange={admins => edit({ admins })}/>
                </Line>
              </Box>
              <div className="flex justify-end"><button type="button" className={`${ghost} !text-rose-300/80`} onClick={reset}>Reset all</button></div>
            </>}
          </fieldset>}
      </div>
      {bot.defaultName && <aside className="order-1 w-full max-w-sm min-w-0 space-y-3 lg:max-w-none lg:sticky lg:top-20 lg:order-2">
        <div className="flex items-center justify-between gap-2"><b className="text-[11px] font-semibold tracking-widest text-[#6c6c74]">LIVE PREVIEW</b>
          {dirty && <div className="flex gap-0.5 rounded-xl border border-white/[.06] bg-[#0e0e11] p-0.5"><button type="button" className={seg(current)} onClick={() => showCurrent(true)}>Current</button><button type="button" className={seg(!current)} onClick={() => showCurrent(false)}>New</button></div>}
        </div>
        <Preview bot={bot} v={current ? bot : v}/>
        <p className="text-xs text-[#6c6c74]">How members see {bot.name}&apos;s profile in this server.</p>
        {bot.previewOnly && <Notice tone="warn">Discord did not confirm the style. Preview only.</Notice>}
      </aside>}
    </div>
    {(dirty || status) && <div className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center px-4">
      <div className="pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-2xl border border-white/[.08] bg-[#0e0e11]/95 py-2 pr-2 pl-4 text-[13px] text-[#b4b4bc] shadow-2xl backdrop-blur">
        <span role="status" className="mr-auto min-w-0 truncate">{status || "Unsaved changes"}</span>
        {dirty && <><button type="button" className={ghost} disabled={busy} onClick={discard}>Discard</button><button type="button" className={primary} disabled={busy || !bot.editable} onClick={() => dialog.current?.showModal()}>Save</button></>}
      </div>
    </div>}
    <dialog ref={dialog} onCancel={e => { if (busy) e.preventDefault() }} className="m-auto max-h-[90dvh] w-[min(94vw,720px)] space-y-5 overflow-auto rounded-2xl border border-white/[.08] bg-[#0e0e11] p-6 text-[#d0d0d5] backdrop:bg-black/75">
      <h2 className="text-lg font-semibold">Apply changes to {bot.name}?</h2>
      {dirty && <div className="grid gap-4 sm:grid-cols-2">{[bot,v].map((item,i) => <div key={i} className="min-w-0 space-y-2">
        <b className="text-sm">{i ? "New" : "Current"}</b><Preview bot={bot} v={item}/><p className="text-xs text-white/60">{item.admins ? "Managers and administrators" : "Owner only"}</p>
      </div>)}</div>}
      <div className="flex justify-end gap-2"><button type="button" className={ghost} disabled={busy} onClick={() => dialog.current?.close()}>Cancel</button>
        <button type="button" className={primary} disabled={busy} onClick={apply}>{busy ? "Saving…" : "Confirm & save"}</button></div>
    </dialog>
  </div>
}

export function Profile({ guildId }: { guildId: string }) {
  const { data, save, error, reload } = useSection<ProfileData>(guildId, "profile")
  return <ProfileView data={data} save={save} error={error} reload={reload}/>
}
