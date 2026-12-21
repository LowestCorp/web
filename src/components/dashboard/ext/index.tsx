"use client"

import {
  Bot, MessageCircle, Gem, Command, ListOrdered, Mic, Shield, Smile, ThumbsUp, Archive, BadgeCheck, Coins, Filter, Gavel, Gift, Hash, KeyRound, Music, Network as NetworkIcon, PartyPopper, ShieldCheck, Tags, Ticket, Trophy,
  type LucideIcon,
} from "lucide-react"
import { Card, Page } from "./ui"
import { Community, CommunityData } from "./community"
import { Economy } from "./economy"
import { LevelsRoles, LevelsXp } from "./levels"
import { Giveaways } from "./giveaways"
import { Profile, Voice, Autoresponder } from "./modules"
import { Moderation } from "./moderation"
import { Music as MusicPage } from "./music"
import { Network } from "./network"
import { Security, TicketsExtra } from "./security"
import { SetupAccess, SetupBackups, SetupChannels, SetupFilters } from "./setup"

/** Secciones de los sistemas nuevos. Cada una edita lo mismo que usan los comandos del bot (core/dashboardExt.js). */
export const extTabs = [
  { id: "leaderboard", label: "Leaderboard", icon: ListOrdered, group: "Server", keywords: "xp rank" },
  { id: "permissions", label: "Fake Permissions", icon: Shield, group: "Security", keywords: "role commands" },
  { id: "voice", label: "VoiceMaster", icon: Mic, group: "Configuration", keywords: "temporary voice channels" },
  { id: "profile", label: "Profile", icon: Bot, group: "Server", keywords: "customize avatar name banner bio lowest 2 3 4" },
  { id: "boosters", label: "Boosters", icon: Gem, group: "Configuration", keywords: "booster roles" },
  { id: "autoresponder", label: "Autoresponder", icon: MessageCircle, group: "Configuration", keywords: "trigger reply" },
  { id: "reactions", label: "Reaction Roles", icon: Smile, group: "Configuration", keywords: "reaction roles" },
  { id: "aliases", label: "Command Aliases", icon: Command, group: "Configuration", keywords: "prefix shortcuts" },
  { id: "suggestions", label: "Suggestions", icon: ThumbsUp, group: "Configuration", keywords: "community" },
  { id: "music", label: "Music", icon: Music, group: "Configuration", keywords: "dj volume autoplay 24/7 voice bitrate now playing player lowest 2 3 4" },
  { id: "moderation", label: "Moderation", icon: Gavel, group: "Security", keywords: "jail mute invoke hardban restricted commands punishments" },
  { id: "setup-access", label: "Setup & access", icon: KeyRound, group: "Configuration", keywords: "permissions staff alias ignore disabled commands roles channels" },
  { id: "setup-filters", label: "Chat filters", icon: Filter, group: "Configuration", keywords: "words links invites spam caps mentions regex automod" },
  { id: "setup-channels", label: "Channels", icon: Hash, group: "Configuration", keywords: "sticky image only honeypot pins badge pagination autoresponder" },
  { id: "setup-backups", label: "Backups", icon: Archive, group: "Configuration", keywords: "backup restore config" },
  { id: "community", label: "Community", icon: PartyPopper, group: "Configuration", keywords: "confessions suggestions birthdays timezone" },
  { id: "community-data", label: "Tags & reminders", icon: Tags, group: "Configuration", keywords: "tags reminders highlights" },
  { id: "levels-xp", label: "Level Rewards", icon: Trophy, group: "Configuration", keywords: "levels rewards multipliers xp rate ignored event" },
  { id: "levels-roles", label: "Role restore", icon: BadgeCheck, group: "Configuration", keywords: "autorole delay screening restore" },
  { id: "giveaways", label: "Giveaways", icon: Gift, group: "Configuration", keywords: "giveaway raffle prize winners blacklist" },
  { id: "economy", label: "Economy", icon: Coins, group: "Configuration", keywords: "shop currency cooldowns counting games coins" },
  { id: "security", label: "Antinuke", icon: ShieldCheck, group: "Security", keywords: "quarantine trusted whitelist logs account age" },
  { id: "tickets", label: "Tickets", icon: Ticket, group: "Security", keywords: "topics priority transcripts staff blacklist" },
  { id: "network", label: "Connections", icon: NetworkIcon, group: "Integrations", keywords: "bots status lowest 2 3 4 vanity network invite" },
] as const satisfies readonly { id: string; label: string; icon: LucideIcon; group: string; keywords: string }[]

export type ExtTab = (typeof extTabs)[number]["id"]
export const isExtTab = (id: string): id is ExtTab => extTabs.some(t => t.id === id)

export function ExtPanel({ tab, guildId }: { tab: ExtTab; guildId: string }) {
  switch (tab) {
    case "leaderboard": return <DiscordGuide title="Leaderboard" hint="View the server XP rankings in Discord." commands={["/leaderboard", "/leaderboard page:2"]} />
    case "permissions": return <DiscordGuide title="Fake Permissions" hint="Allow a role to use bot commands without granting Discord permissions. Choose the role and permission in Discord." commands={["/fakepermissions list", "/fakepermissions add", "/fakepermissions remove"]} />
    case "voice": return <Voice guildId={guildId} />
    case "profile": return <Profile guildId={guildId} />
    case "boosters": return <LevelsRoles guildId={guildId} boosters />
    case "autoresponder": return <Autoresponder guildId={guildId} />
    case "aliases": return <SetupAccess guildId={guildId} aliases />
    case "reactions": return <LevelsRoles guildId={guildId} reactions />
    case "suggestions": return <Community guildId={guildId} suggestions />
    case "music": return <MusicPage guildId={guildId} />
    case "moderation": return <Moderation guildId={guildId} />
    case "setup-access": return <SetupAccess guildId={guildId} />
    case "setup-filters": return <SetupFilters guildId={guildId} />
    case "setup-channels": return <SetupChannels guildId={guildId} />
    case "setup-backups": return <SetupBackups guildId={guildId} />
    case "community": return <Community guildId={guildId} />
    case "community-data": return <CommunityData guildId={guildId} />
    case "levels-xp": return <LevelsXp guildId={guildId} />
    case "levels-roles": return <LevelsRoles guildId={guildId} />
    case "giveaways": return <Giveaways guildId={guildId} />
    case "economy": return <Economy guildId={guildId} />
    case "security": return <Security guildId={guildId} />
    case "tickets": return <TicketsExtra guildId={guildId} />
    case "network": return <Network guildId={guildId} />
  }
}

function DiscordGuide({ title, hint, commands }: { title: string; hint: string; commands: string[] }) {
  return <Page title={title} hint={hint}>
    <Card title="Discord commands" hint="Run these in a channel on this server.">
      {commands.map(command => <code key={command} className="block rounded-lg bg-brand-500/10 p-3 text-sm text-brand-200">{command}</code>)}
    </Card>
  </Page>
}
