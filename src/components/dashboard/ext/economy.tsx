"use client"

import { useState } from "react"
import { ActionButton, Card, ChannelSelect, Field, Form, Loading, Notice, Num, Page, RoleSelect, Row, Switch, Text, btn, btnPrimary, useDraft, useSection, useErrorText, dateLocale, type Base } from "./ui"
import { useLocale, useMessages } from "@/components/site/locale"
import { extMessages } from "@/lib/i18n/areas/ext"

type Item = { itemId: string; name: string; price: number; description: string; roleId: string | null; stock: number }
type Data = Base & {
  settings: { counting: { enabled: boolean; channelId: string | null } }
  countingStats: { current: number; highScore: number }
  shop: Item[]
  currency: { symbol: string; cooldownsMinutes: Record<string, number> }
}

const fmtMinutes = (m: number) => (m >= 1440 ? `${m / 1440} d` : m >= 60 ? `${m / 60} h` : `${m} min`)

export function Economy({ guildId }: { guildId: string }) {
  const { data, error, reload, save, act } = useSection<Data>(guildId, "economy")
  const t = useMessages(extMessages)
  if (!data) return <Loading error={error} retry={reload} />
  return <Page title={t("economy.title")} hint={t("economy.hint")}>
    <Counting data={data} save={save} />
    <Shop data={data} act={act} />
    <Card title={t("economy.currencyCard")} hint={t("economy.currencyHint")}>
      <p className="text-sm text-white/70">{t("economy.currency")} <span className="text-base">{data.currency.symbol}</span></p>
      <div className="flex flex-wrap gap-2">
        {Object.entries(data.currency.cooldownsMinutes).map(([k, m]) => <span key={k} className="rounded-lg bg-white/[.05] px-2.5 py-1 text-sm">{k}: {fmtMinutes(m)}</span>)}
      </div>
    </Card>
  </Page>
}

function Counting({ data, save }: { data: Data; save: (c: unknown) => Promise<string | null> }) {
  const t = useMessages(extMessages)
  const s = useDraft(data.settings.counting, v => save({ counting: v }))
  return <Form title={t("counting.title")} hint={t("counting.hint", { current: data.countingStats.current, record: data.countingStats.highScore })} state={s}>
    <Row title={t("enabled")}><Switch label={t("counting.title")} checked={s.draft.enabled} onChange={enabled => s.set(x => ({ ...x, enabled }))} /></Row>
    <Field label={t("counting.channel")}><ChannelSelect channels={data.meta.channels} value={s.draft.channelId} onChange={channelId => s.set(x => ({ ...x, channelId }))} /></Field>
  </Form>
}

const blank = { itemId: "", name: "", price: 100, description: "", roleId: null as string | null, stock: -1 }

function Shop({ data, act }: { data: Data; act: (a: string, b?: unknown) => Promise<string | null> }) {
  const t = useMessages(extMessages)
  const locale = useLocale()
  const errorText = useErrorText()
  const [item, setItem] = useState(blank)
  const [msg, setMsg] = useState<string | null>(null)
  const set = (p: Partial<typeof blank>) => setItem(x => ({ ...x, ...p }))
  return <Card title={t("shop.card", { n: data.shop.length })} hint={t("shop.hint")}>
    {data.shop.length === 0 && <p className="text-sm text-white/50">{t("shop.empty")}</p>}
    {data.shop.map(i => <div key={i.itemId} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white/[.025] p-3">
      <div className="min-w-0">
        <p className="text-sm font-medium">{i.name} <span className="text-white/50">· {data.currency.symbol} {i.price.toLocaleString(dateLocale(locale))}</span></p>
        <p className="truncate text-xs text-white/45">{i.description || t("shop.noDescription")} · {i.stock < 0 ? t("shop.unlimited") : t("shop.left", { n: i.stock })}{i.roleId ? t("shop.role", { name: data.meta.roles.find(r => r.id === i.roleId)?.name ?? i.roleId }) : ""}</p>
      </div>
      <div className="flex gap-2">
        <button type="button" className={btn} onClick={() => setItem({ ...i })}>{t("edit")}</button>
        <ActionButton danger icon="delete" confirm={t("shop.confirm", { name: i.name })} run={() => act("shopDelete", { itemId: i.itemId })}>{t("remove")}</ActionButton>
      </div>
    </div>)}
    <div className="space-y-4 border-t border-white/[.06] pt-5">
      <p className="text-sm font-medium">{item.itemId ? t("shop.editing", { id: item.itemId }) : t("shop.new")}</p>
      <div className="grid min-w-0 gap-4">
        <Field label={t("name")}><Text value={item.name} max={50} onChange={name => set({ name })} /></Field>
        <Field label={t("shop.price")}><Num wide value={item.price} min={1} max={1_000_000_000} onChange={price => set({ price })} /></Field>
        <Field label={t("shop.stock")} hint={t("shop.stockHint")}><Num wide value={item.stock} min={-1} max={1_000_000} onChange={stock => set({ stock })} /></Field>
        <Field label={t("shop.roleGiven")}><RoleSelect assignable optional={t("none")} roles={data.meta.roles} value={item.roleId} onChange={roleId => set({ roleId })} /></Field>
      </div>
      <Field label={t("description")}><Text value={item.description} max={200} onChange={description => set({ description })} /></Field>
      <div className="flex gap-3">
        <button type="button" className={btnPrimary} disabled={!item.name.trim()} onClick={async () => {
          const err = await act("shopSave", { ...item, itemId: item.itemId || undefined }); setMsg(err); if (!err) setItem(blank)
        }}>{t("shop.save")}</button>
        {item.itemId && <button type="button" className={btn} onClick={() => setItem(blank)}>{t("cancel")}</button>}
      </div>
      {msg && <Notice tone="warn">{errorText(msg)}</Notice>}
    </div>
  </Card>
}
