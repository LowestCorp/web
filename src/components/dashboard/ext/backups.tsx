"use client"

import { useState } from "react"
import { ActionButton, Card, Field, Form, Loading, Notice, Page, Row, Select, Switch, Text, ago, btn, useDraft, useSection, type Base } from "./ui"
import { useLocale, useMessages } from "@/components/site/locale"
import { extSystemsMessages } from "@/lib/i18n/areas/ext-systems"

type Backup = { name: string; label: string; by: string | null; createdAt: string; auto: boolean; sticky: boolean; stats: { channels: number; roles: number; bans: number } | null }
type Saves = { layout: string[]; server: string[]; features: string[]; bans: boolean }
type Data = Base & {
  canManageBackups: boolean; isServerOwner?: boolean; backups: Backup[]; maxBackups: number; maxSticky?: number
  backupSettings?: { interval: "off" | "daily" | "weekly"; saves: Saves; lastLoadAt: string | null }
  backupCatalog?: { layout: Record<string, string>; server: Record<string, string>; features: Record<string, string> }
}
type Act = (action: string, body?: unknown) => Promise<string | null>

export function SetupBackups({ guildId }: { guildId: string }) {
  const { data, error, reload, act } = useSection<Data>(guildId, "setup")
  const [name, setName] = useState("")
  const [created, setCreated] = useState(false)
  const t = useMessages(extSystemsMessages)
  if (!data) return <Loading error={error} retry={reload} />
  if (!data.canManageBackups) return <Page title={t("backups.title")} hint={t("backups.hint")}>
    <Notice>{t("backups.ownerOnly")}</Notice>
  </Page>
  return <Page title={t("backups.title")} hint={t("backups.hint")}>
    <Card title={t("backups.card", { n: data.backups.length, max: data.maxBackups })}>
      <Notice tone="warn">{t("backups.warning")}</Notice>
      {data.backups.length === 0 && <p className="text-sm text-white/50">{t("backups.empty")}</p>}
      {data.backups.map(b => <BackupRow key={b.name} backup={b} owner={Boolean(data.isServerOwner)} act={act} />)}
      {data.backups.length < data.maxBackups && <div className="flex flex-wrap items-center gap-3">
        <div className="w-56"><Text value={name} max={data.isServerOwner ? 50 : 32} onChange={setName} placeholder={t("backups.name")} /></div>
        <ActionButton icon="add" run={async () => {
          setCreated(false)
          const err = await act("backupCreate", name.trim() ? { name: name.trim() } : {})
          if (!err) { setName(""); setCreated(true) }
          return err
        }}>{t("backups.create")}</ActionButton>
      </div>}
      {created && <p role="status" className="text-sm text-white/60">{t("backups.creating")}</p>}
    </Card>
    {data.isServerOwner && data.backupSettings && data.backupCatalog && <Automatic settings={data.backupSettings} catalog={data.backupCatalog} act={act} />}
  </Page>
}

function BackupRow({ backup: b, owner, act }: { backup: Backup; owner: boolean; act: Act }) {
  const t = useMessages(extSystemsMessages)
  const locale = useLocale()
  const [renaming, setRenaming] = useState(false)
  const [label, setLabel] = useState(b.label)
  const details = [ago(b.createdAt, locale), b.stats ? t("backups.stats", b.stats) : t("backups.config"), b.auto && t("backups.auto"), b.sticky && t("backups.sticky")]
  return <div className="space-y-3 rounded-2xl border border-line bg-white/[.025] p-3">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="min-w-0"><p className="truncate font-mono text-sm">{b.label}</p><p className="text-xs text-white/45">{details.filter(Boolean).join(" · ")}</p></div>
      <div className="flex flex-wrap gap-2">
        {owner && <>
          <button type="button" className={btn} onClick={() => setRenaming(x => !x)}>{t("backups.rename")}</button>
          <ActionButton run={() => act("backupUpdate", { name: b.name, sticky: !b.sticky })}>{t(b.sticky ? "backups.unpin" : "backups.pin")}</ActionButton>
          <ActionButton confirm={t("backups.restoreConfirm", { name: b.label })} run={() => act("backupRestore", { name: b.name, confirmed: true })}>{t("backups.restore")}</ActionButton>
        </>}
        <ActionButton danger icon="delete" confirm={t("backups.deleteConfirm", { name: b.label })} run={() => act("backupDelete", { name: b.name })}>{t("backups.delete")}</ActionButton>
      </div>
    </div>
    {renaming && <div className="flex flex-wrap items-center gap-3">
      <div className="w-56"><Text value={label} max={50} onChange={setLabel} placeholder={t("backups.newName")} /></div>
      {label.trim() && <ActionButton run={async () => {
        const err = await act("backupUpdate", { name: b.name, label: label.trim() })
        if (!err) setRenaming(false)
        return err
      }}>{t("save")}</ActionButton>}
    </div>}
  </div>
}

function Automatic({ settings, catalog, act }: { settings: NonNullable<Data["backupSettings"]>; catalog: NonNullable<Data["backupCatalog"]>; act: Act }) {
  const t = useMessages(extSystemsMessages)
  const { layout, server, features, bans } = settings.saves
  const s = useDraft({ interval: settings.interval, saves: { layout, server, features, bans } }, v => act("backupSettings", v))
  const setSaves = (p: Partial<Saves>) => s.set(x => ({ ...x, saves: { ...x.saves, ...p } }))
  return <Form title={t("backups.settings")} state={s}>
    <Field label={t("backups.interval")}><Select value={s.draft.interval} onChange={interval => s.set(x => ({ ...x, interval }))}
      options={(["off", "daily", "weekly"] as const).map(id => ({ id, label: t(`backups.${id}`) }))} /></Field>
    {(["layout", "server", "features"] as const).map(key => <details key={key} className="rounded-lg border border-white/[.06] p-3">
      <summary className="cursor-pointer text-sm">{t(`backups.${key}`)} ({s.draft.saves[key].length}/{Object.keys(catalog[key]).length})</summary>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {Object.entries(catalog[key]).map(([id, label]) => <label key={id} className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={s.draft.saves[key].includes(id)}
            onChange={e => setSaves({ [key]: e.target.checked ? [...s.draft.saves[key], id] : s.draft.saves[key].filter(x => x !== id) })} />{label}
        </label>)}
      </div>
    </details>)}
    <Row title={t("backups.bans")}><Switch label={t("backups.bans")} checked={s.draft.saves.bans} onChange={bans => setSaves({ bans })} /></Row>
  </Form>
}
