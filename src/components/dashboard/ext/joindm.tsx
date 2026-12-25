"use client"

import { ActionButton, Field, Form, Loading, Notice, Page, Row, Switch, Text, useDraft, useSection, type Base } from "./ui"
import { changes } from "./community-shared"
import { useMessages } from "@/components/site/locale"
import { communityMessages } from "@/lib/i18n/areas/ext-community"
import { format } from "@/lib/i18n"

type Settings = { enabled: boolean; message: string }
type Data = Base & { settings: Settings; legacy: boolean; max: number }

const VARIABLES = "{user.mention} {user.name} {user.display_avatar} {user.join_position_suffix} {guild.name} {guild.count} {guild.icon}"

export function JoinDm({ guildId }: { guildId: string }) {
  const { data, error, reload, save, act } = useSection<Data>(guildId, "joindm")
  const t = useMessages(communityMessages)
  if (!data) return <Loading error={error} retry={reload} />
  return <Page title={t("joindm.title")} hint={t("joindm.hint")}>
    {data.legacy && <Notice>{t("joindm.legacy")}</Notice>}
    <JoinForm data={data} save={save} />
    <div className="flex flex-wrap gap-3">
      {data.settings.message && <ActionButton run={() => act("test")}>{t("joindm.test")}</ActionButton>}
      {data.settings.message && <ActionButton danger icon="delete" confirm={t("joindm.resetConfirm")} run={() => act("reset")}>{t("joindm.reset")}</ActionButton>}
    </div>
  </Page>
}

function JoinForm({ data, save }: { data: Data; save: (c: unknown) => Promise<string | null> }) {
  const t = useMessages(communityMessages)
  // A first message enables itself, so the untouched switch is not sent.
  const s = useDraft(data.settings, v => save(changes(data.settings, v)))
  const set = (p: Partial<Settings>) => s.set(x => ({ ...x, ...p }))
  return <Form state={s}>
    <Row title={t("joindm.enabled")}><Switch label={t("joindm.enabled")} checked={s.draft.enabled} onChange={enabled => set({ enabled })} /></Row>
    <Field label={t("joindm.message")} hint={format(t("joindm.variables"), { variables: VARIABLES })}><Text area mono max={data.max} value={s.draft.message} onChange={message => set({ message })} /></Field>
  </Form>
}
