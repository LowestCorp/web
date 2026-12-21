"use client"

import { useState } from "react"
import { ResponseExtras } from "./setup"
import { ActionButton, Card, Field, Form, LineList, Loading, Notice, Num, Page, Row, Switch, Text, btn, useDraft, useSection, type Base } from "./ui"

type Bot = { slot: string; name: string; ready: boolean; nick: string; avatar: string | null; banner: string | null }
type Save = (changes: unknown) => Promise<string | null>
type Props = { guildId: string }

export function Profile({ guildId }: Props) {
  const { data, save, error, reload } = useSection<Base & { bots: Bot[]; signature: string }>(guildId, "profile")
  const [slot, choose] = useState("main")
  if (!data) return <Loading error={error} retry={reload} />
  const bot = data.bots.find(b => b.slot === slot)
  return <Page title="Profile" hint="Customize how each bot appears in this server.">
    <div className="flex flex-wrap gap-2">{data.bots.map(b => <button key={b.slot} className={`rounded-full px-4 py-2 text-sm ${b.slot === slot ? "bg-white text-black" : "bg-white/5"}`} onClick={() => choose(b.slot)}>{b.name}</button>)}</div>
    {bot?.ready ? <EditProfile key={slot} bot={bot} save={save} signature={data.signature} /> :
      <Notice tone="warn">This bot is offline or unavailable in this server. Check Connections. <button className={btn} onClick={reload}>Retry</button></Notice>}
  </Page>
}

function EditProfile({ bot, signature, save }: { bot: Bot; signature: string; save: Save }) {
  const [values, set] = useState<Record<string, string>>({})
  const [status, report] = useState("")
  const apply = async (sub: string, value?: string) => {
    report("")
    const issue = await save({ slot: bot.slot, sub, value })
    if (!issue) {
      report(`${bot.name} · ${sub === "reset" ? "Profile reset" : `${sub} updated`}`)
      if (sub === "reset") set({})
      else if (value === "reset") set(x => ({ ...x, [sub]: "" }))
    }
    return issue
  }
  const background = (key: "avatar" | "banner") => {
    const url = /^https:\/\/[^\s"\\]+$/i.test(values[key]) ? values[key] : bot[key]
    return url ? `url("${url}")` : undefined
  }
  return <>
    <Card title="Preview" hint="Discord does not return the existing bio. Only your draft is shown.">
      <div className="overflow-hidden rounded-xl bg-white/5">
        <div className="h-32 bg-brand-500/40 bg-cover bg-center" style={{ backgroundImage: background("banner") }} />
        <div className="px-5 pb-5">
          <div className="-mt-10 size-20 rounded-full border-4 border-[#19181c] bg-brand-500 bg-cover bg-center" style={{ backgroundImage: background("avatar") }} />
          <p className="mt-2 break-words text-lg font-semibold">{values.name || bot.nick} <span className="rounded bg-indigo-500 px-1 text-xs">APP</span></p>
          <p className="mt-2 whitespace-pre-wrap break-words text-sm text-white/70">{signature}{"\n"}{values.bio}</p>
        </div>
      </div>
    </Card>
    <Card title="Server profile" hint="Apply one change at a time. Images must be public HTTPS links to a PNG, JPG or GIF up to 8 MB.">
      {Object.entries({ name: 32, avatar: 2048, banner: 2048, bio: 190 - signature.length - 2 }).map(([key, max]) =>
        <div key={key} className="space-y-2">
          <Field label={key[0].toUpperCase() + key.slice(1)}><Text max={max} area={key === "bio"} value={values[key] ?? ""} placeholder={key === "name" ? bot.nick : max === 2048 ? "https://" : ""} onChange={v => set(x => ({ ...x, [key]: v }))} /></Field>
          <div className="flex gap-2"><ActionButton run={() => apply(key, values[key])}>Apply</ActionButton><ActionButton run={() => apply(key, "reset")}>Reset</ActionButton></div>
        </div>)}
      <ActionButton danger confirm="Reset this bot’s entire server profile?" run={() => apply("reset")}>Reset profile</ActionButton>
      <p role="status" className="text-sm text-emerald-300">{status}</p>
    </Card>
  </>
}

type VoiceConfig = { defaultName: string; saveSettings: boolean; bitrate: number; blacklist: string[] }
export function Voice({ guildId }: Props) {
  const { data, error, reload, save } = useSection<Base & { settings: VoiceConfig | null; maximum: number; admin: boolean }>(guildId, "voice")
  if (!data) return <Loading error={error} retry={reload} />
  return <Page title="VoiceMaster" hint="Configure temporary voice channels.">
    {!data.settings ? <Notice>Run /voicemaster setup in Discord, then refresh this page.</Notice> : !data.admin ? <Notice>Administrator permission is required.</Notice> :
      <VoiceForm settings={data.settings} maximum={data.maximum} save={save} />}
  </Page>
}

function VoiceForm({ settings, maximum, save }: { settings: VoiceConfig; maximum: number; save: Save }) {
  const s = useDraft(settings, save)
  return <Form title="Channel defaults" state={s}>
    <Field label="Channel name" hint="Use {user} for the owner."><Text max={100} value={s.draft.defaultName} onChange={defaultName => s.set(x => ({ ...x, defaultName }))} /></Field>
    <Row title="Bitrate (kbps)"><Num min={8} max={maximum} value={s.draft.bitrate} onChange={bitrate => s.set(x => ({ ...x, bitrate }))} /></Row>
    <Row title="Remember member settings"><Switch label="Save settings" checked={s.draft.saveSettings} onChange={saveSettings => s.set(x => ({ ...x, saveSettings }))} /></Row>
    <Field label="Blocked words"><LineList value={s.draft.blacklist} max={100} itemMax={50} onChange={blacklist => s.set(x => ({ ...x, blacklist }))} /></Field>
  </Form>
}

const empty = { trigger: "", response: "", strict: false, reply: false }
export function Autoresponder({ guildId }: Props) {
  const { data, error, reload, save, act } = useSection<Base & { items: (typeof empty)[] }>(guildId, "autoresponder")
  const [item, set] = useState(empty)
  if (!data) return <Loading error={error} retry={reload} />
  return <Page title="Autoresponder" hint="Send a message when someone uses a trigger.">
    <Card title={`Responses (${data.items.length}/50)`} hint="Saving an existing trigger updates its response.">
      {data.items.map(i => <Row key={i.trigger} title={i.trigger} hint={i.response.slice(0, 100)}>
        <button className={btn} onClick={() => set({ ...empty, ...i })}>Edit</button>
        <ActionButton danger confirm="Remove this response?" run={() => act("remove", { trigger: i.trigger })}>Delete</ActionButton>
      </Row>)}
      <Field label="Trigger"><Text max={100} value={item.trigger} onChange={trigger => set({ ...item, trigger })} /></Field>
      <Field label="Response"><Text max={2000} area value={item.response} onChange={response => set({ ...item, response })} /></Field>
      <Row title="Match the whole message"><Switch label="Strict" checked={item.strict} onChange={strict => set({ ...item, strict })} /></Row>
      <Row title="Reply to the message"><Switch label="Reply" checked={item.reply} onChange={reply => set({ ...item, reply })} /></Row>
      <ActionButton run={async () => { const issue = await save(item); if (!issue) set(empty); return issue }}>Save response</ActionButton>
    </Card>
    <ResponseExtras guildId={guildId} />
  </Page>
}
