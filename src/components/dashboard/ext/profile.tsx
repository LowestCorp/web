"use client"

import { useRef, useState, type CSSProperties } from "react"
import { Upload, RotateCcw, Check } from "lucide-react"
import { Card, Field, Loading, Notice, Page, Row, Switch, Text, btn, input, useSection, type Base } from "./ui"
import "./profile.css"

type Style = { font_id: number; effect_id: number; colors: number[] }
type Persona = { alias?: string; accent?: string; emoji?: string; footer?: string }
type Values = { nick: string; bio: string; avatar: string | null; banner: string | null; style: Style | null; admins: boolean; persona: Persona }
type Bot = Values & {
  slot: string; name: string; ready: boolean; editable: boolean; owner: boolean; verified: boolean; joined: string
  defaultAvatar: string; defaultBanner: string | null; defaultName: string; defaultBio: string; previewOnly: boolean
}
const fonts = [[11,"gg sans"],[3,"Sakura"],[4,"Jellybean"],[6,"Modern"],[7,"Medieval"],[8,"8Bit"],
  [10,"Vampyre"],[12,"Tempo"],[13,"Monkey Bars"],[14,"Mainframe"],[15,"Headbang"],[16,"Journal"]] as const
const effects = ["Solid", "Gradient", "Neon", "Toon", "Pop"]
const palette = [0xffffff, 0xb69aff, 0x818cf8, 0x38bdf8, 0x34d399, 0xfcd34d, 0xfb7185, 0xf472b6]
const standard = { font_id: 11, effect_id: 1, colors: [0xffffff] }
const hex = (v: number) => `#${v.toString(16).padStart(6, "0")}`
const pill = (on: boolean) => `rounded-full px-4 py-2 text-sm transition ${on ? "bg-brand-500 text-white" : "bg-white/5 text-white/65 hover:bg-white/10"}`
const tile = (on: boolean) => `rounded-xl border p-3 transition hover:-translate-y-0.5 hover:border-brand-400 ${on ? "border-brand-400 bg-brand-500/15" : "border-white/10 bg-white/[.02]"}`
const primary = "rounded-xl bg-brand-500 px-5 py-2 text-sm font-medium hover:bg-brand-400 disabled:opacity-50"

function sample({ font_id, effect_id, colors }: Style): CSSProperties {
  const color = hex(colors[0])
  const style: CSSProperties = { color, fontFamily: `profile${font_id}, sans-serif` }
  if (effect_id === 2) return { ...style, backgroundImage: `linear-gradient(100deg,${color},${hex(colors[1] ?? palette[1])})`, backgroundClip: "text", color: "transparent" }
  if (effect_id === 3) style.textShadow = `0 0 10px ${color}, 0 0 22px ${color}`
  if (effect_id === 4) style.textShadow = "1px 2px #13101f, -1px -1px #13101f, 0 3px #fff8"
  if (effect_id === 5) return { ...style, color: "white", textShadow: `2px 3px ${color}` }
  return style
}

function Styles({ value, change }: { value: Style | null; change: (s: Style | null) => void }) {
  const s = value || standard
  const update = (patch: Partial<Style>) => {
    const next = { ...s, ...patch }
    next.colors = next.effect_id === 2 ? [next.colors[0], next.colors[1] ?? palette[1]] : [next.colors[0]]
    change(JSON.stringify(next) === JSON.stringify(standard) ? null : next)
  }
  return <Card title="Display name style" hint="Fonts are approximate. Discord may ignore experimental bot styles. Unconfirmed styles are saved for preview only.">
    <Row title="Font" hint="Choose a typeface."><button className={btn} onClick={() => update({ font_id: 11 })}>Reset</button></Row>
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{fonts.map(([id, name]) =>
      <button key={id} aria-pressed={s.font_id === id} className={tile(s.font_id === id)} onClick={() => update({ font_id: id })}>
        <span className="block text-xl" style={{ fontFamily: `profile${id},sans-serif` }}>lowest</span>
        <span className="text-xs text-white/55">{name}</span>
      </button>)}</div>
    <Row title="Effect" hint="Hover to preview."><button className={btn} onClick={() => update({ effect_id: 1 })}>Reset</button></Row>
    <div className="flex flex-wrap gap-2">{effects.map((name, i) =>
      <button key={name} className={`${tile(s.effect_id === i+1)} group grow`} onClick={() => update({ effect_id: i+1 })}>
        <span className="inline-block motion-safe:group-hover:animate-pulse" style={sample({ ...s, effect_id: i+1 })}>{name}</span>
      </button>)}</div>
    <Row title="Colour" hint="Choose a preset or mix your own."><button className={btn} onClick={() => update({ colors: standard.colors })}>Reset</button></Row>
    {s.colors.map((v, i) => {
      const set = (color: number) => update({ colors: s.colors.map((x,j) => i === j ? color : x) })
      return <div key={i} className="flex flex-wrap items-center gap-3">
        {palette.map(color => <button key={color} aria-label={`Colour ${i+1}: ${hex(color)}`} className="grid size-6 place-items-center rounded-full text-black" style={{ backgroundColor: hex(color) }} onClick={() => set(color)}>{color === v && <Check size={14}/>}</button>)}
        <input aria-label={`Custom colour ${i+1}`} type="color" className="size-8 cursor-pointer bg-transparent" value={hex(v)} onChange={e => set(parseInt(e.target.value.slice(1),16))} />
        <span className="font-mono text-xs text-white/60">{hex(v)}</span>
      </div>
    })}
    <Row title="Reset style"><button className={btn} onClick={() => change(null)}><RotateCcw size={14}/>Reset</button></Row>
  </Card>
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
  return <div className="space-y-3 rounded-xl border border-dashed border-white/15 p-4 hover:border-brand-400"
    onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); if (!ref.current?.matches(":disabled")) void upload(e.dataTransfer.files[0]) }}>
    <Row title={label} hint={`${avatar ? "Square" : "5:2"} · Centre crop · ${value ? "Custom image" : "Using lowest’s default"}`}>
      <div className={`shrink-0 bg-brand-500/30 bg-cover bg-center ${avatar ? "size-14 rounded-full" : "h-12 w-28 rounded-lg"}`} style={picture(value || fallback)}/>
    </Row>
    <input ref={ref} hidden type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={e => { void upload(e.target.files?.[0]); e.target.value = "" }}/>
    <div className="flex flex-wrap gap-2">
      <button className={btn} onClick={() => ref.current?.click()}><Upload size={14}/>Upload</button>
      <button className={btn} disabled={!value} onClick={() => { report(""); change(null) }}>Remove</button>
      <button className={btn} onClick={() => { report(""); change(null) }}>Reset</button>
    </div>
    <input aria-label={`${label} URL`} className={input} maxLength={2048} placeholder="Or paste an HTTPS image URL" value={value?.startsWith("data:") ? "" : value || ""} onChange={e => { report(""); change(e.target.value || null) }}/>
    {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}
  </div>
}

function Preview({ bot, v }: { bot: Bot; v: Values }) {
  const p = v.persona
  return <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#1a1821]">
    <div className="bg-gradient-to-br from-brand-500 to-[#30244f]"><div className="aspect-[5/2] bg-cover bg-center" style={picture(v.banner || bot.defaultBanner)}/></div>
    <div className="space-y-3 px-5 pb-5">
      <div className="relative -mt-11 size-24 rounded-full border-[6px] border-[#1a1821] bg-brand-500 bg-cover bg-center" style={picture(v.avatar || bot.defaultAvatar)}>
        <span className="absolute right-0 bottom-0 size-5 rounded-full border-4 border-[#1a1821] bg-emerald-400"/>
      </div>
      <div className="break-words text-xl font-semibold"><span style={sample(v.style || standard)}>{v.nick || bot.defaultName}</span>{" "}
        <span className="inline-block rounded bg-indigo-500 px-1.5 align-middle text-[10px] leading-4">{bot.verified && "✓ "}APP</span></div>
      <div className="text-sm whitespace-pre-wrap break-words text-white/80">{(v.bio || bot.defaultBio).split(/(\*\*.+?\*\*|`[^`]+`|\*[^*]+\*)/g).map((t,i) =>
        i%2 === 0 ? t : t.startsWith("**") ? <strong key={i}>{t.slice(2,-2)}</strong> : t.startsWith("`") ? <code key={i}>{t.slice(1,-1)}</code> : <em key={i}>{t.slice(1,-1)}</em>)}</div>
      <div className="border-t border-white/10 pt-3 text-xs text-white/65"><b className="mb-1 block text-white">Member since</b>{bot.joined && new Date(bot.joined).toLocaleDateString("en-US", { dateStyle: "medium" })}</div>
      {bot.slot === "main" && <div className="rounded-lg border-l-4 bg-black/20 p-3 text-sm break-words" style={{ borderColor: p.accent || "#916de3" }}>
        <b>{p.emoji} {p.alias || v.nick || bot.defaultName}</b><p className="text-white/60">Now playing</p><small>{p.footer}</small>
      </div>}
    </div>
  </div>
}

export function Profile({ guildId }: { guildId: string }) {
  const { data, save, error, reload } = useSection<Base & { bots: Bot[] }>(guildId, "profile")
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
  return <Page title="Bot profile" hint="How lowest looks in this server, and the channels it posts profile pictures to.">
    <div className="flex flex-wrap gap-2">{data.bots.map(b => <button key={b.slot} disabled={busy} className={pill(slot === b.slot)} onClick={() => {
      if (b.slot !== slot && (!dirty || confirm("Discard unsaved changes and switch bots?"))) { discard(); choose(b.slot) }
    }}>{b.name}</button>)}</div>
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_310px]">
      <div className="min-w-0 space-y-5">
        <div className="flex flex-wrap gap-1">{["Profile","Persona","AutoPFP"].map(t => <button key={t} className={pill(tab === t)} onClick={() => select(t)}>{t}</button>)}</div>
        {!bot.ready && <Notice tone="warn">Bot offline or unavailable. <button className={btn} onClick={reload}>Retry</button></Notice>}
        {bot.ready && !bot.editable && <Notice>Only the server owner can edit this profile.</Notice>}
        {tab === "AutoPFP" ? <Card title="AutoPFP" hint="Coming soon — automatic avatar and banner posts are unavailable."><span className={pill(true)}>Coming soon</span></Card> :
          bot.defaultName && <fieldset key={slot} disabled={busy || !bot.editable} className="min-w-0 space-y-5">
            {tab === "Persona" ? slot !== "main" ? <Notice>Switch to lowest to customize music cards. Auxiliary bots do not send these cards.</Notice> :
              <Card title="Persona" hint="Used on lowest’s music player cards in this server. Leave blank for defaults.">
                {(["alias","emoji","footer"] as const).map(k => <Field key={k} label={{ alias: "Message display name", emoji: "Brand emoji", footer: "Footer text" }[k]}>
                  <Text value={v.persona[k] || ""} max={{ alias: 32, emoji: 16, footer: 100 }[k]} onChange={x => persona({ [k]: x })}/>
                </Field>)}
                <Row title="Accent colour"><input aria-label="Accent colour" type="color" value={v.persona.accent || "#916de3"} onChange={e => persona({ accent: e.target.value })}/></Row>
                <button className={btn} onClick={() => edit({ persona: {} })}>Reset persona</button>
              </Card> : <>
              <Card title="Identity">
                {(["nick","bio"] as const).map(k => <div key={k}>
                  <Field label={k === "nick" ? "Display name" : "About me"} hint={k === "nick" ? `Leave empty to use ${bot.defaultName}.` : "Markdown supported. Existing bios may be hidden by Discord."}>
                    <Text value={v[k]} area={k === "bio"} max={k === "nick" ? 32 : 190} placeholder={k === "nick" ? bot.defaultName : bot.defaultBio} onChange={x => edit({ [k]: x })}/>
                  </Field>
                  <div className="mt-2 flex items-center justify-end gap-3 text-xs text-white/50">{v[k].length}/{k === "nick" ? 32 : 190}
                    <button className={btn} onClick={() => k === "bio" && !bot.bio ? set(prev => ({ ...prev, bio: "" })) : edit({ [k]: "" })}>Reset</button>
                  </div>
                </div>)}
              </Card>
              <Styles value={v.style} change={style => edit({ style })}/>
              <Card title="Avatar and banner" hint="Drop a PNG, JPEG, WebP or GIF here. Up to 8 MB each. Animated GIFs keep moving.">
                <Media avatar value={v.avatar} fallback={bot.defaultAvatar} change={avatar => edit({ avatar })}/>
                <Media avatar={false} value={v.banner} fallback={bot.defaultBanner} change={banner => edit({ banner })}/>
              </Card>
              <Card title="Who can edit">
                <Row title="Administrators can edit" hint="Allow Manage Server or Administrator. When off, only the owner can edit. Only the owner can change this.">
                  <fieldset disabled={!bot.owner}><Switch checked={v.admins} label="Administrators can edit" onChange={admins => edit({ admins })}/></fieldset>
                </Row>
              </Card>
              <button className={`${btn} text-rose-300`} onClick={reset}>Reset all</button>
            </>}
          </fieldset>}
      </div>
      {bot.defaultName && <aside className="min-w-0 space-y-4 xl:sticky xl:top-20 xl:max-h-[calc(100dvh-11rem)] xl:overflow-y-auto">
        <div className="flex items-center justify-between gap-2"><b className="text-xs tracking-widest text-white/60">LIVE PREVIEW</b>
          {dirty && <div className="flex gap-1"><button className={pill(current)} onClick={() => showCurrent(true)}>Current</button><button className={pill(!current)} onClick={() => showCurrent(false)}>New</button></div>}
        </div>
        <Preview bot={bot} v={current ? bot : v}/>
        <p className="text-xs text-white/55">How members see {bot.name}&apos;s profile in this server.</p>
        {bot.previewOnly && <Notice tone="warn">Discord did not confirm the style. Preview only.</Notice>}
      </aside>}
    </div>
    {(dirty || status) && <div className="sticky bottom-4 z-20 flex flex-wrap items-center gap-3 rounded-2xl border border-brand-400/30 bg-[#211b30] p-4 text-sm shadow-xl">
      <span role="status" className="mr-auto">{status || "Unsaved changes"}</span>
      {dirty && <><button className={btn} disabled={busy} onClick={discard}>Discard</button><button className={primary} disabled={busy || !bot.editable} onClick={() => dialog.current?.showModal()}>Save</button></>}
    </div>}
    <dialog ref={dialog} onCancel={e => { if (busy) e.preventDefault() }} className="m-auto max-h-[90dvh] w-[min(94vw,720px)] space-y-5 overflow-auto rounded-2xl border border-white/10 bg-[#100e16] p-6 text-white backdrop:bg-black/75">
      <h2 className="text-xl font-semibold">Apply changes to {bot.name}?</h2>
      {dirty && <div className="grid gap-4 sm:grid-cols-2">{[bot,v].map((item,i) => <div key={i} className="min-w-0 space-y-2">
        <b>{i ? "New" : "Current"}</b><Preview bot={bot} v={item}/><p className="text-xs text-white/60">{item.admins ? "Managers and administrators" : "Owner only"}</p>
      </div>)}</div>}
      <div className="flex justify-end gap-2"><button className={btn} disabled={busy} onClick={() => dialog.current?.close()}>Cancel</button>
        <button className={primary} disabled={busy} onClick={apply}>{busy ? "Saving…" : "Confirm & save"}</button></div>
    </dialog>
  </Page>
}
