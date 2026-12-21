"use client"

import { useState } from "react"
import { ResponseExtras } from "./setup"
import { ActionButton, Card, Field, Form, LineList, Loading, Notice, Num, Page, Row, Switch, Text, btn, useDraft, useSection, type Base } from "./ui"

export { Profile } from "./profile"
type Save = (changes: unknown) => Promise<string | null>
type Props = { guildId: string }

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
