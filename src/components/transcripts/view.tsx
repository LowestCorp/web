"use client"

import { urls } from "@/lib/site/env"
import Link from "next/link"
import { useEffect, useState } from "react"
import { ArrowLeft, ChevronRight, FileText, Loader2, PanelsTopLeft } from "lucide-react"
import { Logo } from "@/components/site/settings"
import { LanguageSelect, useMessages } from "@/components/site/locale"
import { GuildIcon, SignIn } from "@/components/dashboard/account"
import { transcriptsMessages } from "@/lib/i18n/areas/transcripts"

export type TranscriptServer = {
  id: string
  name: string
  icon: string | null
  total: number
  transcripts: { id: string; title: string; opener: string | null; closer: string | null; messages: number; createdAt: number }[]
}

const card = "flex items-center gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4 transition hover:border-brand-200/25 hover:bg-white/[0.04]"

export function TranscriptsView({ user, servers, selected, failed, root = "/" }: { user: string | null; servers: TranscriptServer[] | null; selected?: string; failed?: boolean; root?: string }) {
  const t = useMessages(transcriptsMessages)
  const server = servers?.find(s => s.id === selected)
  const [opening, setOpening] = useState<string>()
  useEffect(() => setOpening(undefined), [selected, servers])

  if (!user) return <SignIn href="/auth/discord?next=transcripts" lead={t("transcripts.signin")} error={failed ? "discord" : undefined} home={urls.site} />

  return (
    <div className="mx-auto min-h-[100svh] max-w-[760px] px-5 pb-16">
      <header className="flex flex-wrap items-center justify-between gap-3 py-6">
        <Link href={urls.site} aria-label="lowest"><Logo size={40} /></Link>
        <div className="flex items-center gap-4 text-[13px] text-white/55">
          <span>{t("transcripts.signedIn")} <b className="font-medium text-white">{user}</b></span>
            <form action="/auth/logout?next=transcripts" method="post">
              <button className="rounded-full bg-white/[0.07] px-4 py-2.5 font-medium text-white transition hover:bg-white/[0.12]">{t("transcripts.logout")}</button>
            </form>
          <LanguageSelect />
        </div>
      </header>

      <h1 className="mt-8 font-display text-4xl font-semibold tracking-tight">{server ? server.name : t("transcripts.title")}</h1>
      <p className="mt-2 text-sm text-white/55">{server ? t("transcripts.count", { count: server.total }) : t("transcripts.lead")}</p>

      {server ? (
        <>
          <Link href={root} className="mt-6 inline-flex items-center gap-2 text-sm text-white/60 hover:text-white"><ArrowLeft size={15} />{t("transcripts.back")}</Link>
          <ul className="mt-4 space-y-2.5">
            {server.transcripts.map(item => (
              <li key={item.id}>
                <a href={`${urls.transcripts}/${item.id}`} target="_blank" rel="noreferrer" className={card}>
                  <FileText size={20} className="shrink-0 text-brand-200" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{item.title}</span>
                    <span className="block truncate text-[12.5px] text-white/50">
                      {[item.opener && t("transcripts.openedBy", { name: item.opener }), item.closer && t("transcripts.closedBy", { name: item.closer }), t("transcripts.messages", { count: item.messages })].filter(Boolean).join(" · ")}
                    </span>
                  </span>
                  <span className="shrink-0 text-[12px] text-white/45">{item.createdAt ? new Date(item.createdAt).toISOString().slice(0, 10) : ""}</span>
                </a>
              </li>
            ))}
          </ul>
        </>
      ) : !servers?.length ? (
        <div className="mt-8 flex min-h-[224px] flex-col items-center justify-center gap-5 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-8 text-center">
          <PanelsTopLeft size={34} className="text-white/15" />
          <p className="text-sm text-brand-200">{t(servers ? "transcripts.empty" : "transcripts.unavailable")}</p>
        </div>
      ) : (
        <ul className="mt-8 space-y-2.5">
          {servers.map(s => (
            <li key={s.id}>
              <Link href={`${root}?server=${s.id}`} onClick={e => { if (!e.ctrlKey && !e.metaKey && !e.shiftKey) setOpening(s.id) }} className={card}>
                <GuildIcon guild={s} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{s.name}</span>
                  <span className="block text-[12.5px] text-white/50">{t("transcripts.count", { count: s.total })}</span>
                </span>
                {opening === s.id && selected !== s.id
                  ? <Loader2 size={18} className="shrink-0 animate-spin text-brand-200" />
                  : <ChevronRight size={18} className="shrink-0 text-white/40" />}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
