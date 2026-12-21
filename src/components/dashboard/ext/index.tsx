"use client"

import {
  Archive, BadgeCheck, Coins, Filter, Gavel, Gift, Hash, KeyRound, Music, Network as NetworkIcon, PartyPopper, ShieldCheck, Tags, Ticket, Trophy,
  type LucideIcon,
} from "lucide-react"
import { Community, CommunityData } from "./community"
import { Economy } from "./economy"
import { Giveaways, LevelsRoles, LevelsXp } from "./levels"
import { Moderation } from "./moderation"
import { Music as MusicPage } from "./music"
import { Network } from "./network"
import { Security, TicketsExtra } from "./security"
import { SetupAccess, SetupBackups, SetupChannels, SetupFilters } from "./setup"

/** Secciones de los sistemas nuevos. Cada una edita lo mismo que usan los comandos del bot (core/dashboardExt.js). */
export const extTabs = [
  { id: "music", label: "Music", icon: Music, group: "Music", keywords: "dj volume autoplay 24/7 voice bitrate now playing player lowest 2 3 4" },
  { id: "moderation", label: "Moderation", icon: Gavel, group: "Moderation", keywords: "jail mute invoke hardban restricted commands punishments" },
  { id: "setup-access", label: "Access", icon: KeyRound, group: "Setup", keywords: "permissions staff alias ignore disabled commands roles channels" },
  { id: "setup-filters", label: "Chat filters", icon: Filter, group: "Setup", keywords: "words links invites spam caps mentions regex automod" },
  { id: "setup-channels", label: "Channels", icon: Hash, group: "Setup", keywords: "sticky image only honeypot pins badge pagination autoresponder" },
  { id: "setup-backups", label: "Backups", icon: Archive, group: "Setup", keywords: "backup restore config" },
  { id: "community", label: "Community", icon: PartyPopper, group: "Community", keywords: "confessions suggestions birthdays timezone" },
  { id: "community-data", label: "Tags & reminders", icon: Tags, group: "Community", keywords: "tags reminders highlights" },
  { id: "levels-xp", label: "XP & rewards", icon: Trophy, group: "Levels & Roles", keywords: "levels rewards multipliers xp rate ignored event" },
  { id: "levels-roles", label: "Role tools", icon: BadgeCheck, group: "Levels & Roles", keywords: "reaction roles autorole delay screening booster restore" },
  { id: "giveaways", label: "Giveaways", icon: Gift, group: "Levels & Roles", keywords: "giveaway raffle prize winners blacklist" },
  { id: "economy", label: "Economy", icon: Coins, group: "Economy", keywords: "shop currency cooldowns counting games coins" },
  { id: "security", label: "Security", icon: ShieldCheck, group: "Security", keywords: "quarantine trusted whitelist logs account age" },
  { id: "tickets", label: "Tickets", icon: Ticket, group: "Security", keywords: "topics priority transcripts staff blacklist" },
  { id: "network", label: "Connections", icon: NetworkIcon, group: "Connections", keywords: "bots status lowest 2 3 4 vanity network invite" },
] as const satisfies readonly { id: string; label: string; icon: LucideIcon; group: string; keywords: string }[]

export type ExtTab = (typeof extTabs)[number]["id"]
export const isExtTab = (id: string): id is ExtTab => extTabs.some(t => t.id === id)

export function ExtPanel({ tab, guildId }: { tab: ExtTab; guildId: string }) {
  switch (tab) {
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
