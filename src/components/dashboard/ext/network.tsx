"use client"

import { ExternalLink } from "lucide-react"
import { Card, Loading, Notice, Page, Pill, ago, nameOf, useSection, type Base } from "./ui"
import { useLocale, useMessages } from "@/components/site/locale"
import { extMessages } from "@/lib/i18n/areas/ext"

type Bot = { slot: string; kind: "main" | "music"; name: string; online: boolean; inGuild: boolean; ping: number | null; guilds: number; invite: string | null; heartbeat?: string | null; version?: string | null }
type Vanity = {
  configured: boolean; inGuild: boolean | null; invite: string | null; source: string | null
  online?: boolean | null; heartbeat?: string; guilds?: number
  settings: { substring: string | null; strict: boolean; channelId: string | null; roles: number; roleIds?: string[]; hasMessage: boolean; awarded: number } | null
}
type Data = Base & { bots: Bot[]; vanity: Vanity }

export function Network({ guildId }: { guildId: string }) {
  const { data, error, reload } = useSection<Data>(guildId, "network")
  const t = useMessages(extMessages)
  const locale = useLocale()
  if (!data) return <Loading error={error} retry={reload} />
  const v = data.vanity
  return <Page title={t("net.title")} hint={t("net.hint")}>
    <Card title={t("net.card")} hint={t("net.cardHint")}>
      <div className="divide-y divide-white/[.06]">
        {data.bots.map(b => <div key={b.slot} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
          <div>
            <p className="text-sm font-medium">{b.name}</p>
            <p className="text-xs text-white/45">
              {t(b.kind === "main" ? "net.main" : "net.music")}
              {b.ping !== null && b.ping >= 0 ? ` · ${b.ping} ms` : ""}{b.kind === "music" ? ` · ${t("bot.servers", { n: b.guilds })}` : ""}
              {b.heartbeat ? ` · ${t("bot.seen", { date: ago(b.heartbeat, locale) })}` : ""}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Pill on={b.online}>{t(b.online ? "bot.online" : "bot.offline")}</Pill>
            <Pill on={!!b.inGuild}>{t(b.inGuild == null ? "bot.unknownMembership" : b.inGuild ? "bot.inServer" : "bot.notInServer")}</Pill>
            {b.invite && <a href={b.invite} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-brand-200 underline">{t("bot.invite")} <ExternalLink size={12} /></a>}
          </div>
        </div>)}
      </div>
    </Card>
    <Card title={t("vanity.title")} hint={t("vanity.hint")}>
      {!v.configured ? <Notice>{t("vanity.notConnected")}</Notice> : <>
        <div className="flex flex-wrap items-center gap-2">
          <Pill on={!!v.online}>{t(v.online == null ? "vanity.statusUnknown" : v.online ? "bot.online" : "bot.offline")}</Pill>
          <Pill on={Boolean(v.inGuild)}>{t(v.inGuild == null ? "bot.unknownMembership" : v.inGuild ? "bot.inServer" : "bot.notInServer")}</Pill>
          {v.heartbeat && <span className="text-xs text-white/55">{v.guilds != null && `${t("bot.servers", { n: v.guilds })} · `}{t("bot.seen", { date: ago(v.heartbeat, locale) })}</span>}
          {v.invite && <a href={v.invite} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-brand-200 underline">{t("bot.invite")} <ExternalLink size={12} /></a>}
        </div>
        {v.settings ? <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div><dt className="text-white/45">{t("vanity.text")}</dt><dd>{v.settings.substring ?? t("notSet")}{v.settings.strict ? t("vanity.strict") : ""}</dd></div>
          <div><dt className="text-white/45">{t("vanity.roles")}</dt><dd>{v.settings.roleIds?.map(id => nameOf(data.meta.roles, id)).join(", ") || v.settings.roles}</dd></div>
          <div><dt className="text-white/45">{t("channel")}</dt><dd>{nameOf(data.meta.all, v.settings.channelId)}</dd></div>
          <div><dt className="text-white/45">{t("vanity.thankyou")}</dt><dd>{t(v.settings.hasMessage ? "vanity.set" : "default")}</dd></div>
          <div><dt className="text-white/45">{t("vanity.rewarded")}</dt><dd>{v.settings.awarded}</dd></div>
        </dl> : <p className="text-sm text-white/50">{t(v.source === "unreadable" ? "vanity.unreadable" : "vanity.notShared")}</p>}
      </>}
    </Card>
  </Page>
}
