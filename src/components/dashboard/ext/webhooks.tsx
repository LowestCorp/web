"use client"

import { useState } from "react"
import { ActionButton, Card, ChannelSelect, Field, Loading, Page, Row, Select, Switch, Text, useSection, type Base } from "./ui"
import { useMessages } from "@/components/site/locale"
import { extSystemsMessages } from "@/lib/i18n/areas/ext-systems"

type Hook = { identifier: string; channelId: string; channelName: string | null; owner: string; locked: boolean; canUse: boolean; canLock: boolean }
type Data = Base & { items: Hook[]; limit: number }

export function Webhooks({ guildId }: { guildId: string }) {
  const { data, error, reload, act } = useSection<Data>(guildId, "webhooks")
  const t = useMessages(extSystemsMessages)
  const [channelId, setChannel] = useState<string | null>(null)
  const [name, setName] = useState("")
  const [identifier, setIdentifier] = useState("")
  const [message, setMessage] = useState("")
  const [link, setLink] = useState("")
  const [edited, setEdited] = useState("")
  const [done, setDone] = useState<"create" | "send" | "edit" | null>(null)
  if (!data) return <Loading error={error} retry={reload} />
  const usable = data.items.filter(h => h.canUse)
  const label = (h: Hook) => `${h.identifier} - #${h.channelName ?? h.channelId}`
  const run = async (kind: "create" | "send" | "edit", body: unknown) => {
    setDone(null)
    const err = await act(kind, body)
    if (!err) setDone(kind)
    return err
  }
  const ok = (kind: typeof done) => done === kind && <p role="status" className="text-sm text-emerald-300">{t("hooks.done")}</p>
  return <Page title={t("hooks.title")} hint={t("hooks.hint")}>
    <Card title={t("hooks.list", { n: data.items.length, max: data.limit })}>
      {data.items.length === 0 && <p className="text-sm text-white/50">{t("hooks.empty")}</p>}
      {data.items.map(h => <Row key={h.identifier} title={label(h)} hint={t("hooks.owner", { user: h.owner })}>
        <div className="flex items-center gap-3">
          <span className="text-xs text-white/50">{t("hooks.locked")}</span>
          {h.canLock ? <Switch label={t("hooks.locked")} checked={h.locked} onChange={locked => { void act("lock", { identifier: h.identifier, locked }) }} />
            : <span className="text-xs">{h.locked ? "🔒" : "-"}</span>}
          {h.canUse && <ActionButton danger icon="delete" confirm={t("hooks.deleteConfirm", { id: h.identifier })} run={() => act("remove", { identifier: h.identifier })}>{t("hooks.delete")}</ActionButton>}
        </div>
      </Row>)}
    </Card>
    {data.items.length < data.limit && <Card title={t("hooks.new")}>
      <ChannelSelect channels={data.meta.channels} value={channelId} onChange={setChannel} />
      <Text value={name} max={80} onChange={setName} placeholder={t("hooks.name")} />
      {channelId && <ActionButton icon="add" run={async () => {
        const err = await run("create", { channelId, name })
        if (!err) { setName(""); setChannel(null) }
        return err
      }}>{t("hooks.create")}</ActionButton>}
      {ok("create")}
    </Card>}
    {usable.length > 0 && <Card title={t("hooks.send")}>
      <Select value={identifier} onChange={setIdentifier} options={[{ id: "", label: t("hooks.pick") }, ...usable.map(h => ({ id: h.identifier, label: label(h) }))]} />
      <Text area value={message} max={4000} onChange={setMessage} placeholder={t("hooks.script")} />
      {identifier && message.trim() && <ActionButton run={() => run("send", { identifier, message })}>{t("hooks.sendButton")}</ActionButton>}
      {ok("send")}
    </Card>}
    {usable.length > 0 && <Card title={t("hooks.edit")}>
      <Field label={t("hooks.link")}><Text value={link} max={200} onChange={setLink} mono /></Field>
      <Text area value={edited} max={4000} onChange={setEdited} placeholder={t("hooks.script")} />
      {link.trim() && edited.trim() && <ActionButton run={() => run("edit", { link, message: edited })}>{t("hooks.editButton")}</ActionButton>}
      {ok("edit")}
    </Card>}
  </Page>
}
