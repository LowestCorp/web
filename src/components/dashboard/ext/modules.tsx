"use client"

import { useState } from "react"
import { ActionButton, Card, Field, Form, LineList, Loading, Notice, Num, Page, Row, Switch, Text, btn, useDraft, useSection, type Base } from "./ui"
import { useMessages } from "@/components/site/locale"
import { extMessages } from "@/lib/i18n/areas/ext"

export { Profile } from "./profile"
type Save = (changes: unknown) => Promise<string | null>
type Props = { guildId: string }

type VoiceConfig = { defaultName: string; saveSettings: boolean; bitrate: number; blacklist: string[] }
export function Voice({ guildId }: Props) {
  const { data, error, reload, save } = useSection<Base & { settings: VoiceConfig | null; maximum: number; admin: boolean }>(guildId, "voice")
  const t = useMessages(extMessages)
  if (!data) return <Loading error={error} retry={reload} />
  return <Page title={t("voice.title")} hint={t("voice.hint")}>
    {!data.settings ? <Notice>{t("voice.setup")}</Notice> : !data.admin ? <Notice>{t("voice.admin")}</Notice> :
      <VoiceForm settings={data.settings} maximum={data.maximum} save={save} />}
  </Page>
}

function VoiceForm({ settings, maximum, save }: { settings: VoiceConfig; maximum: number; save: Save }) {
  const t = useMessages(extMessages)
  const s = useDraft(settings, save)
  return <Form title={t("voice.defaults")} state={s}>
    <Field label={t("voice.channelName")} hint={t("voice.channelNameHint")}><Text max={100} value={s.draft.defaultName} onChange={defaultName => s.set(x => ({ ...x, defaultName }))} /></Field>
    <Row title={t("voice.bitrate")}><Num min={8} max={maximum} value={s.draft.bitrate} onChange={bitrate => s.set(x => ({ ...x, bitrate }))} /></Row>
    <Row title={t("voice.remember")}><Switch label={t("voice.saveSettings")} checked={s.draft.saveSettings} onChange={saveSettings => s.set(x => ({ ...x, saveSettings }))} /></Row>
    <Field label={t("voice.blocked")}><LineList value={s.draft.blacklist} max={100} itemMax={50} onChange={blacklist => s.set(x => ({ ...x, blacklist }))} /></Field>
  </Form>
}

