"use client"

import { useState } from "react"
import { ActionButton, Card, ChannelSelect, Field, Form, Loading, Notice, Num, Page, RoleSelect, Row, Switch, Text, btn, btnPrimary, useDraft, useSection, type Base } from "./ui"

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
  if (!data) return <Loading error={error} retry={reload} />
  return <Page title="Economy and games" hint="The server shop and the counting game.">
    <Counting data={data} save={save} />
    <Shop data={data} act={act} />
    <Card title="Currency and cooldowns" hint="Set by lowest for every server.">
      <p className="text-sm text-white/70">Currency: <span className="text-base">{data.currency.symbol}</span></p>
      <div className="flex flex-wrap gap-2">
        {Object.entries(data.currency.cooldownsMinutes).map(([k, m]) => <span key={k} className="rounded-lg bg-white/[.05] px-2.5 py-1 text-sm">{k}: {fmtMinutes(m)}</span>)}
      </div>
    </Card>
  </Page>
}

function Counting({ data, save }: { data: Data; save: (c: unknown) => Promise<string | null> }) {
  const s = useDraft(data.settings.counting, v => save({ counting: v }))
  return <Form title="Counting" hint={`Members count up together, one number at a time. Current: ${data.countingStats.current} · record: ${data.countingStats.highScore}.`} state={s}>
    <Row title="Enabled"><Switch label="Counting" checked={s.draft.enabled} onChange={enabled => s.set(x => ({ ...x, enabled }))} /></Row>
    <Field label="Counting channel"><ChannelSelect channels={data.meta.channels} value={s.draft.channelId} onChange={channelId => s.set(x => ({ ...x, channelId }))} /></Field>
  </Form>
}

const blank = { itemId: "", name: "", price: 100, description: "", roleId: null as string | null, stock: -1 }

function Shop({ data, act }: { data: Data; act: (a: string, b?: unknown) => Promise<string | null> }) {
  const [item, setItem] = useState(blank)
  const [msg, setMsg] = useState<string | null>(null)
  const set = (p: Partial<typeof blank>) => setItem(x => ({ ...x, ...p }))
  return <Card title={`Shop (${data.shop.length}/50)`} hint="Items members buy with the server currency. An item can give a role.">
    {data.shop.length === 0 && <p className="text-sm text-white/50">The shop is empty.</p>}
    {data.shop.map(i => <div key={i.itemId} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[.06] p-3">
      <div className="min-w-0">
        <p className="text-sm font-medium">{i.name} <span className="text-white/50">· {data.currency.symbol} {i.price.toLocaleString("en-US")}</span></p>
        <p className="truncate text-xs text-white/45">{i.description || "No description"} · {i.stock < 0 ? "unlimited" : `${i.stock} left`}{i.roleId ? ` · role @${data.meta.roles.find(r => r.id === i.roleId)?.name ?? i.roleId}` : ""}</p>
      </div>
      <div className="flex gap-2">
        <button type="button" className={btn} onClick={() => setItem({ ...i })}>Edit</button>
        <ActionButton danger icon="delete" confirm={`Remove ${i.name} from the shop?`} run={() => act("shopDelete", { itemId: i.itemId })}>Remove</ActionButton>
      </div>
    </div>)}
    <div className="space-y-4 border-t border-white/[.06] pt-5">
      <p className="text-sm font-medium">{item.itemId ? `Editing ${item.itemId}` : "New item"}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name"><Text value={item.name} max={50} onChange={name => set({ name })} /></Field>
        <Field label="Price"><Num wide value={item.price} min={1} max={1_000_000_000} onChange={price => set({ price })} /></Field>
        <Field label="Stock" hint="-1 = unlimited"><Num wide value={item.stock} min={-1} max={1_000_000} onChange={stock => set({ stock })} /></Field>
        <Field label="Role given"><RoleSelect assignable optional="None" roles={data.meta.roles} value={item.roleId} onChange={roleId => set({ roleId })} /></Field>
      </div>
      <Field label="Description"><Text value={item.description} max={200} onChange={description => set({ description })} /></Field>
      <div className="flex gap-3">
        <button type="button" className={btnPrimary} disabled={!item.name.trim()} onClick={async () => {
          const err = await act("shopSave", { ...item, itemId: item.itemId || undefined }); setMsg(err); if (!err) setItem(blank)
        }}>Save item</button>
        {item.itemId && <button type="button" className={btn} onClick={() => setItem(blank)}>Cancel</button>}
      </div>
      {msg && <Notice tone="warn">{msg}</Notice>}
    </div>
  </Card>
}
