"use client"

import { ExternalLink } from "lucide-react"
import { Card, Loading, Notice, Page, Pill, ago, nameOf, useSection, type Base } from "./ui"

type Bot = { slot: string; kind: "main" | "music"; name: string; online: boolean; inGuild: boolean; ping: number | null; guilds: number; invite: string | null; heartbeat?: string | null; version?: string | null }
type Vanity = {
  configured: boolean; inGuild: boolean | null; invite: string | null; source: string | null
  online?: boolean | null; heartbeat?: string; guilds?: number
  settings: { substring: string | null; strict: boolean; channelId: string | null; roles: number; roleIds?: string[]; hasMessage: boolean; awarded: number } | null
}
type Data = Base & { bots: Bot[]; vanity: Vanity }

export function Network({ guildId }: { guildId: string }) {
  const { data, error, reload } = useSection<Data>(guildId, "network")
  if (!data) return <Loading error={error} retry={reload} />
  const v = data.vanity
  return <Page title="Connections" hint="Status of every lowest bot in this server.">
    <Card title="lowest network" hint="The main bot and the music bots (lowest 2, 3 and 4).">
      <div className="divide-y divide-white/[.06]">
        {data.bots.map(b => <div key={b.slot} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
          <div>
            <p className="text-sm font-medium">{b.name}</p>
            <p className="text-xs text-white/45">
              {b.kind === "main" ? "Main bot" : "Music bot"}
              {b.ping !== null && b.ping >= 0 ? ` · ${b.ping} ms` : ""}{b.kind === "music" ? ` · ${b.guilds} servers` : ""}
              {b.heartbeat ? ` · seen ${ago(b.heartbeat)}` : ""}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Pill on={b.online}>{b.online ? "Online" : "Offline"}</Pill>
            <Pill on={!!b.inGuild}>{b.inGuild == null ? "Membership unknown" : b.inGuild ? "In this server" : "Not in this server"}</Pill>
            {b.invite && <a href={b.invite} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-brand-200 underline">Invite <ExternalLink size={12} /></a>}
          </div>
        </div>)}
      </div>
    </Card>
    <Card title="lowest vanity" hint="Rewards members who put your vanity link in their status.">
      {!v.configured ? <Notice>The vanity bot isn&apos;t connected to the dashboard yet. The bot owner can enable it in the bot configuration (see docs/NETWORK.md).</Notice> : <>
        <div className="flex flex-wrap items-center gap-2">
          <Pill on={!!v.online}>{v.online == null ? "Status unknown" : v.online ? "Online" : "Offline"}</Pill>
          <Pill on={Boolean(v.inGuild)}>{v.inGuild == null ? "Membership unknown" : v.inGuild ? "In this server" : "Not in this server"}</Pill>
          {v.heartbeat && <span className="text-xs text-white/55">{v.guilds != null && `${v.guilds} servers · `}seen {ago(v.heartbeat)}</span>}
          {v.invite && <a href={v.invite} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-brand-200 underline">Invite <ExternalLink size={12} /></a>}
        </div>
        {v.settings ? <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div><dt className="text-white/45">Vanity text</dt><dd>{v.settings.substring ?? "Not set"}{v.settings.strict ? " (strict)" : ""}</dd></div>
          <div><dt className="text-white/45">Reward roles</dt><dd>{v.settings.roleIds?.map(id => nameOf(data.meta.roles, id)).join(", ") || v.settings.roles}</dd></div>
          <div><dt className="text-white/45">Channel</dt><dd>{nameOf(data.meta.all, v.settings.channelId)}</dd></div>
          <div><dt className="text-white/45">Thank-you message</dt><dd>{v.settings.hasMessage ? "Set" : "Default"}</dd></div>
          <div><dt className="text-white/45">Members rewarded</dt><dd>{v.settings.awarded}</dd></div>
        </dl> : <p className="text-sm text-white/50">{v.source === "unreadable" ? "The vanity data file couldn't be read." : "Configuration details aren't shared with the dashboard. Use /vanity in Discord to change them."}</p>}
      </>}
    </Card>
  </Page>
}
