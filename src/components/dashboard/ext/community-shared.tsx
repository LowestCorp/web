"use client"

import { IdList, MultiPick, Field, chanPick, input, rolePick, type Meta } from "./ui"
import { useMessages } from "@/components/site/locale"
import { communityMessages } from "@/lib/i18n/areas/extCommunity"
import { extMessages } from "@/lib/i18n/areas/ext"

type Channel = { id: string; name: string }

/** Solo lo que cambi\u00f3: el bot no vuelve a validar ni reescribe lo dem\u00e1s. */
export function changes<T extends object>(source: T, draft: T): Partial<T> {
  return Object.fromEntries(Object.entries(draft).filter(([k, v]) => JSON.stringify(v) !== JSON.stringify(source[k as keyof T]))) as Partial<T>
}

/** Sin recortar mientras se escribe; el navegador valida el rango al enviar. */
export function NumberInput({ value, min, max, step = 1, onChange }: { value: number; min: number; max: number; step?: number; onChange: (v: number) => void }) {
  return <input type="number" className={`${input} w-28 text-center`} min={min} max={max} step={step} required value={Number.isNaN(value) ? "" : value}
    onChange={e => onChange(e.target.valueAsNumber)} />
}

/** Una lista mixta de IDs (canales, roles y miembros) repartida en sus selectores. */
export function IgnorePicker({ value, onChange, channels, meta, max }: { value: string[]; onChange: (v: string[]) => void; channels: Channel[]; meta: Meta; max: number }) {
  const t = useMessages(communityMessages)
  const e = useMessages(extMessages)
  const channelIds = new Set(channels.map(c => c.id))
  const roleIds = new Set(meta.roles.map(r => r.id))
  const chans = value.filter(id => channelIds.has(id))
  const roles = value.filter(id => roleIds.has(id))
  const users = value.filter(id => !channelIds.has(id) && !roleIds.has(id))
  return <div className="grid min-w-0 gap-4">
    <Field label={t("channels")}><MultiPick channels options={chanPick(channels)} value={chans} max={max - roles.length - users.length} empty={e("noChannels")} onChange={v => onChange([...v, ...roles, ...users])} /></Field>
    <Field label={t("roles")}><MultiPick options={rolePick(meta)} value={roles} max={max - chans.length - users.length} empty={e("noRoles")} onChange={v => onChange([...chans, ...v, ...users])} /></Field>
    <Field label={t("users")}><IdList value={users} max={Math.max(2, max - chans.length - roles.length)} onChange={v => onChange([...chans, ...roles, ...v])} /></Field>
  </div>
}
