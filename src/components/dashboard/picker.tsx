"use client"

import { useState } from "react"
import * as Popover from "@radix-ui/react-popover"
import { Command } from "cmdk"
import { Check, ChevronDown, Search, X } from "lucide-react"
import { useMessages } from "@/components/site/locale"
import { dashMessages } from "@/lib/i18n/areas/dashboard-core"

export type Option = { id: string; name: string; color?: string; disabled?: boolean }

type Props = {
  options: Option[]
  value: string[]
  onChange: (ids: string[]) => void
  max: number
  placeholder: string
  empty?: string
  disabled?: boolean
  required?: boolean
  single?: boolean
  users?: boolean
}

function Name({ option }: { option: Option }) {
  return <>
    {option.color && <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: option.color === "#000000" ? "#99aab5" : option.color }} />}
    <span className="truncate">{option.name}</span>
  </>
}

export function Picker({ options, value, onChange, max, placeholder, empty, disabled, required, single, users }: Props) {
  const t = useMessages(dashMessages)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const selected = value.map(id => options.find(o => o.id === id) ?? { id, name: users ? `@${id}` : t("pick.unavailable", { id }) })
  const choices = [...selected.filter(o => !options.some(a => a.id === o.id)), ...options]
  const userId = query.trim().match(/^(?:<@!?)?(\d{17,20})>?$/)?.[1]
  if (users && userId && !choices.some(o => o.id === userId)) choices.unshift({ id: userId, name: `@${userId}` })
  function toggle(id: string) {
    onChange(value.includes(id) ? value.filter(x => x !== id) : single ? [id] : [...value, id])
    setQuery("")
    if (single) setOpen(false)
  }
  return <Popover.Root open={open} onOpenChange={next => { setOpen(next); setQuery("") }}>
    <Popover.Trigger type="button" disabled={disabled} aria-label={`${placeholder}: ${selected.map(o => o.name).join(", ")}`}
      className="relative flex min-h-11 w-full min-w-0 items-center justify-between gap-2 rounded-2xl border border-line bg-white/[.035] px-3 py-2 text-left text-sm text-white/75 hover:border-brand-400/50 focus-visible:ring-2 focus-visible:ring-brand-400 disabled:opacity-50">
      {selected.length ? <span className="flex min-w-0 flex-wrap gap-1">
        {selected.map(o => <span key={o.id} className="inline-flex max-w-full items-center gap-1.5 rounded-md bg-brand-500/20 px-2 py-1 text-xs text-brand-100"><Name option={o} /></span>)}
      </span> : placeholder}
      <ChevronDown size={15} className="shrink-0" />
    </Popover.Trigger>
    {required && !disabled && <input className="sr-only" tabIndex={-1} aria-label={placeholder} required value={value[0] || ""} onChange={() => {}} onInvalid={() => setOpen(true)} />}
    <Popover.Portal>
      <Popover.Content align="start" sideOffset={6} collisionPadding={10} className="z-[90] w-[var(--radix-popover-trigger-width)] min-w-[min(17rem,90vw)] rounded-2xl border border-line-strong bg-[#14111d] p-1.5 text-sm text-white shadow-2xl">
        <Command loop label={placeholder} filter={(id, search, keywords) =>
          [id, ...(keywords ?? [])].join(" ").toLowerCase().includes(search.toLowerCase().trim().replace(/[<>!@]/g, "")) ? 1 : 0}>
          <div className="flex items-center gap-2 border-b border-white/10 px-2">
            <Search size={15} className="text-white/40" />
            <Command.Input placeholder={t(users ? "pick.searchUsers" : "pick.search")} value={query} onValueChange={setQuery} className="w-full bg-transparent py-2.5 outline-none" />
          </div>
          <Command.List className="max-h-[min(16rem,calc(var(--radix-popover-content-available-height)-4rem))] overflow-auto pt-1">
            <Command.Empty className="p-3 text-white/50">{users ? t("pick.enterUser") : choices.length ? t("pick.noMatches") : empty || t("pick.noOptions")}</Command.Empty>
            {value.length > 0 && !query && <Command.Item value="clear" className="flex cursor-pointer items-center gap-2 rounded-lg p-2 text-white/60 data-[selected=true]:bg-white/10" onSelect={() => { onChange([]); setOpen(false) }}>
              <X size={14} />{t("pick.clear")}
            </Command.Item>}
            {choices.map(o => {
              const checked = value.includes(o.id)
              return <Command.Item key={o.id} value={o.id} keywords={[o.name]} onSelect={() => toggle(o.id)}
                disabled={!checked && (o.disabled || (!single && value.length >= max))}
                className="flex cursor-pointer items-center gap-2 rounded-lg p-2 data-[disabled=true]:cursor-default data-[disabled=true]:opacity-40 data-[selected=true]:bg-brand-500/25">
                <Name option={o} />
                {checked && <><span className="sr-only">{t("pick.selected")}</span><Check size={15} className="ml-auto shrink-0 text-brand-200" /></>}
              </Command.Item>
            })}
          </Command.List>
        </Command>
      </Popover.Content>
    </Popover.Portal>
  </Popover.Root>
}
