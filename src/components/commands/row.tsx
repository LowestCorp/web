"use client"

import { memo, useState } from "react"
import { Check, ChevronDown, Copy, Link2, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { prettyPermission } from "@/lib/commands/catalog"
import { useLocale, useMessages } from "@/components/site/locale"
import { commandsMessages, PERMISSION_ES } from "@/lib/i18n/areas/commands"
import { SIGN, tokens, type Entry, type Mode } from "./model"

export function usePermissionLabel() {
  const locale = useLocale()
  return (p: string) => (locale === "es" && PERMISSION_ES[p]) || prettyPermission(p)
}

export function Highlight({ text, terms }: { text: string; terms: string[] }) {
  if (!terms.length) return <>{text}</>
  const pattern = new RegExp(`(${terms.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi")
  return (
    <>
      {text.split(pattern).map((part, i) =>
        i % 2 ? (
          <mark key={i} className="rounded-[4px] bg-brand-400/30 text-white">{part}</mark>
        ) : (
          part
        ),
      )}
    </>
  )
}

function CopyButton({ value, label, icon: Icon = Copy }: { value: () => string; label: string; icon?: LucideIcon }) {
  const [done, setDone] = useState(false)
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(value()).then(() => {
          setDone(true)
          setTimeout(() => setDone(false), 1400)
        }, () => {})
      }}
      className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-white/55 transition-colors hover:bg-white/10 hover:text-white"
      aria-label={label}
      title={label}
    >
      {done ? <Check className="h-4 w-4 text-emerald-300" /> : <Icon className="h-4 w-4" />}
    </button>
  )
}

const CHIP = {
  required: "border-brand-300/40 bg-brand-500/25 text-brand-50",
  optional: "border-dashed border-white/25 text-white/65",
  note: "border-transparent text-white/40",
}

function Usage({ usage, mode }: { usage: string; mode: Mode }) {
  // "a <x> | a remove <x>" lists alternative forms.
  const forms = usage.split(/\s\|\s/)
  return (
    <div className="space-y-2">
      {forms.map((form, n) => (
        <div key={n} className="flex flex-wrap items-center gap-1.5">
          {tokens(form).map((t, i) =>
            t.kind === "text" ? (
              <span key={i} className="font-semibold text-white">
                {i === 0 && SIGN[mode]}
                {t.value}
              </span>
            ) : (
              <span key={i} className={cn("rounded-md border px-1.5 py-px text-[12px]", CHIP[t.kind])}>{t.value}</span>
            ),
          )}
        </div>
      ))}
    </div>
  )
}

function Detail({ usage, path, mode, entry }: { usage: string; path: string; mode: Mode; entry?: Entry }) {
  const t = useMessages(commandsMessages)
  const permissionLabel = usePermissionLabel()
  const params = [...new Map(tokens(usage).filter(k => k.kind === "required" || k.kind === "optional").map(k => [k.value, k])).values()]
  return (
    <div className="space-y-3.5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1 break-words rounded-xl border border-white/[0.07] bg-black/40 px-4 py-3 font-mono text-[13px]">
          <Usage usage={usage} mode={mode} />
        </div>
        <div className="flex gap-2">
          <CopyButton value={() => SIGN[mode] + usage} label={t("cmd.copySyntax")} />
          <CopyButton
            value={() => `${location.origin}/commands?${mode === "prefix" ? "type=prefix&" : ""}cmd=${encodeURIComponent(path)}`}
            icon={Link2}
            label={t("cmd.copyLink")}
          />
        </div>
      </div>
      <dl className="grid gap-x-5 gap-y-2 text-[12.5px] sm:grid-cols-[104px_minmax(0,1fr)]">
        {params.length > 0 && (
          <>
            <dt className="pt-0.5 text-white/40">{t("cmd.parameters")}</dt>
            <dd className="flex flex-wrap gap-1.5">
              {params.map(p => (
                <span key={p.value} className={cn("inline-flex items-center gap-1.5 rounded-lg border px-2 py-0.5", CHIP[p.kind as "required" | "optional"])}>
                  <span className="font-mono">{p.value}</span>
                  <span className="text-[10.5px] opacity-70">{t(p.kind === "required" ? "cmd.required" : "cmd.optional")}</span>
                </span>
              ))}
            </dd>
          </>
        )}
        {entry && (
          <>
            <dt className="pt-0.5 text-white/40">{t("cmd.permission")}</dt>
            <dd className="flex flex-wrap gap-1.5">
              {entry.permissions.length ? (
                entry.permissions.map(p => (
                  <span key={p} className="rounded-lg bg-amber-400/10 px-2 py-0.5 text-amber-200 ring-1 ring-inset ring-amber-300/25">{permissionLabel(p)}</span>
                ))
              ) : (
                <span className="text-white/65">{t("cmd.everyone")}</span>
              )}
            </dd>
          </>
        )}
        {!!entry?.aliases.length && (
          <>
            <dt className="text-white/40">{t("cmd.aliases")}</dt>
            <dd className="break-words font-mono text-white/75">{entry.aliases.join(", ")}</dd>
          </>
        )}
        {entry?.example && (
          <>
            <dt className="text-white/40">{t("cmd.example")}</dt>
            <dd className="break-words font-mono text-brand-200">
              {SIGN[mode]}
              {entry.example}
            </dd>
          </>
        )}
      </dl>
    </div>
  )
}

export const CommandRow = memo(function CommandRow({
  entry,
  mode,
  terms,
  tag,
  open,
  sub,
  onToggle,
}: {
  entry: Entry
  mode: Mode
  terms: string[]
  /** Category name, shown in search results. */
  tag?: string
  open: boolean
  sub: string | null
  onToggle: (key: string, sub?: string | null) => void
}) {
  const t = useMessages(commandsMessages)
  const own = `${entry.path}\n${entry.description}`.toLowerCase()
  const matches = terms.length && !terms.every(k => own.includes(k))
    ? entry.subs.filter(s => terms.every(k => `${s.path}\n${s.description}`.toLowerCase().includes(k)))
    : []
  const list = open ? entry.subs : matches.slice(0, 4)

  return (
    <div
      id={entry.key}
      className={cn(
        "scroll-mt-48 overflow-hidden rounded-2xl border [contain-intrinsic-size:auto_60px] [content-visibility:auto]",
        open ? "border-brand-300/30 bg-brand-500/[0.07]" : "border-white/[0.06] bg-white/[0.022] hover:border-white/[0.13] hover:bg-white/[0.04]",
      )}
    >
      <button type="button" aria-expanded={open} onClick={() => onToggle(entry.key)} className="flex w-full items-center gap-3 px-4 py-3.5 text-left sm:px-5">
        <span className="min-w-0 flex-1 sm:flex sm:items-baseline sm:gap-4">
          <span className="block shrink-0 truncate font-mono text-[14px] font-semibold text-white sm:w-[34%]">
            <span className="text-brand-300">{SIGN[mode]}</span>
            <Highlight text={entry.path} terms={terms} />
          </span>
          <span className={cn("block min-w-0 flex-1 text-[13px] text-white/55", !open && "truncate")}>
            <Highlight text={entry.description} terms={terms} />
          </span>
        </span>
        {tag && <span className="hidden shrink-0 rounded-full bg-white/[0.06] px-2.5 py-0.5 text-[11.5px] text-white/50 md:inline">{tag}</span>}
        {entry.subs.length > 0 && (
          <span className="shrink-0 font-mono text-[11.5px] text-white/40" title={t(entry.subs.length === 1 ? "cmd.subcommand" : "cmd.subcommands", { n: entry.subs.length })}>
            +{entry.subs.length}
          </span>
        )}
        <ChevronDown className={cn("h-4 w-4 shrink-0 text-white/35 transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <div className="ui-rise px-4 pb-4 sm:px-5 sm:pb-5" style={{ animationDuration: "0.3s" }}>
          <Detail usage={entry.usage} path={entry.path} mode={mode} entry={entry} />
        </div>
      )}

      {list.length > 0 && (
        <div className="border-t border-white/[0.06]">
          {open && <p className="px-4 pb-1 pt-3 text-[11.5px] text-white/35 sm:px-5">{t(list.length === 1 ? "cmd.subcommand" : "cmd.subcommands", { n: list.length })}</p>}
          {list.map(s => {
            const on = open && sub === s.path
            return (
              <div key={s.path} className={cn("border-b border-white/[0.04] last:border-0", on && "bg-black/25")}>
                <button
                  type="button"
                  aria-expanded={on}
                  onClick={() => onToggle(entry.key, on ? null : s.path)}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-white/[0.03] sm:px-5"
                >
                  <span className="min-w-0 flex-1 sm:flex sm:items-baseline sm:gap-4">
                    <span className="block shrink-0 truncate font-mono text-[13px] text-white/85 sm:w-[34%]">
                      <span className="text-white/35">{SIGN[mode]}</span>
                      <Highlight text={s.path} terms={terms} />
                    </span>
                    <span className={cn("block min-w-0 flex-1 text-[12.5px] text-white/50", !on && "truncate")}>
                      <Highlight text={s.description} terms={terms} />
                    </span>
                  </span>
                  <ChevronDown className={cn("h-3.5 w-3.5 shrink-0 text-white/30 transition-transform", on && "rotate-180")} />
                </button>
                {on && (
                  <div className="px-4 pb-4 sm:px-5">
                    <Detail usage={s.usage} path={s.path} mode={mode} />
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
})
