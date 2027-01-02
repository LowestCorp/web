"use client"

import {
  Bot, MessageCircle, Gem, Command, ListOrdered, Mic, Shield, Smile, ThumbsUp, Archive, BadgeCheck, Coins, Filter, Gavel, Gift, Hash, KeyRound, Music, Network as NetworkIcon, PartyPopper, Rss, BellRing, Laugh, Gauge, Timer, Zap, Pin, ShieldCheck, Tags, Ticket, Trophy,
  List, MousePointerClick, Mail, MessageSquareLock, Webhook,
  type LucideIcon,
} from "lucide-react"
import { Card, Page } from "./ui"
import dynamic from "next/dynamic"
import { useMessages, useT } from "@/components/site/locale"
import { extMessages, type ExtKey } from "@/lib/i18n/areas/ext"
import { skeleton } from "../styles"

const Skeleton = () => <div className={`${skeleton} h-64`} />
const Community = dynamic(() => import("./community").then(m => m.Community), { loading: Skeleton })
const CommunityData = dynamic(() => import("./community").then(m => m.CommunityData), { loading: Skeleton })
const Economy = dynamic(() => import("./economy").then(m => m.Economy), { loading: Skeleton })
const LevelsRoles = dynamic(() => import("./levels").then(m => m.LevelsRoles), { loading: Skeleton })
const LevelsXp = dynamic(() => import("./levels").then(m => m.LevelsXp), { loading: Skeleton })
const Roles = dynamic(() => import("./roles").then(m => m.Roles), { loading: Skeleton })
const Giveaways = dynamic(() => import("./giveaways").then(m => m.Giveaways), { loading: Skeleton })
const Profile = dynamic(() => import("./modules").then(m => m.Profile), { loading: Skeleton })
const Voice = dynamic(() => import("./modules").then(m => m.Voice), { loading: Skeleton })
const Autoresponder = dynamic(() => import("./responder").then(m => m.Autoresponder), { loading: Skeleton })
const Moderation = dynamic(() => import("./moderation").then(m => m.Moderation), { loading: Skeleton })
const MusicPage = dynamic(() => import("./music").then(m => m.Music), { loading: Skeleton })
const Network = dynamic(() => import("./network").then(m => m.Network), { loading: Skeleton })
const Board = dynamic(() => import("./boards").then(m => m.Board), { loading: Skeleton })
const Suggestions = dynamic(() => import("./suggestions").then(m => m.Suggestions), { loading: Skeleton })
const Confessions = dynamic(() => import("./confessions").then(m => m.Confessions), { loading: Skeleton })
const JoinDm = dynamic(() => import("./joindm").then(m => m.JoinDm), { loading: Skeleton })
const Automation = dynamic(() => import("./automation").then(m => m.Automation), { loading: Skeleton })
const Social = dynamic(() => import("./social").then(m => m.Social), { loading: Skeleton })
const Security = dynamic(() => import("./security").then(m => m.Security), { loading: Skeleton })
const TicketsExtra = dynamic(() => import("./security").then(m => m.TicketsExtra), { loading: Skeleton })
const SetupAccess = dynamic(() => import("./setup").then(m => m.SetupAccess), { loading: Skeleton })
const SetupBackups = dynamic(() => import("./backups").then(m => m.SetupBackups), { loading: Skeleton })
const SetupChannels = dynamic(() => import("./setup").then(m => m.SetupChannels), { loading: Skeleton })
const ChatFilters = dynamic(() => import("./filters").then(m => m.ChatFilters), { loading: Skeleton })
const Verification = dynamic(() => import("./verification").then(m => m.Verification), { loading: Skeleton })
const Webhooks = dynamic(() => import("./webhooks").then(m => m.Webhooks), { loading: Skeleton })

export const extTabs = [
  { id: "leaderboard", label: "Leaderboard", icon: ListOrdered, group: "Server", keywords: "xp rank" },
  { id: "permissions", label: "Fake Permissions", icon: Shield, group: "Security", keywords: "role commands" },
  { id: "voice", label: "VoiceMaster", icon: Mic, group: "Configuration", keywords: "temporary voice channels" },
  { id: "webhooks", label: "Webhooks", icon: Webhook, group: "Configuration", keywords: "webhook send edit message" },
  { id: "profile", label: "Profile", icon: Bot, group: "Server", keywords: "customize avatar name banner bio lowest 2 3 4" },
  { id: "boosters", label: "Boosters", icon: Gem, group: "Configuration", keywords: "booster roles" },
  { id: "autoresponder", label: "Autoresponder", icon: MessageCircle, group: "Configuration", keywords: "trigger reply" },
  { id: "reactions", label: "Reaction Roles", icon: Smile, group: "Configuration", keywords: "reaction roles" },
  { id: "button-roles", label: "Button Roles", icon: MousePointerClick, group: "Configuration", keywords: "button roles buttonrole" },
  { id: "dropdown-roles", label: "Dropdown Roles", icon: List, group: "Configuration", keywords: "dropdown roles menu select" },
  { id: "aliases", label: "Command Aliases", icon: Command, group: "Configuration", keywords: "prefix shortcuts" },
  { id: "suggestions", label: "Suggestions", icon: ThumbsUp, group: "Configuration", keywords: "community" },
  { id: "confessions", label: "Confessions", icon: MessageSquareLock, group: "Configuration", keywords: "confess anonymous blocked reports" },
  { id: "joindm", label: "Join DM", icon: Mail, group: "Configuration", keywords: "welcome dm direct message new members" },
  { id: "music", label: "Music", icon: Music, group: "Configuration", keywords: "dj volume autoplay 24/7 voice bitrate now playing player lowest 2 3 4" },
  { id: "verification", label: "Verification", icon: BadgeCheck, group: "Security", keywords: "verify captcha gate new members raid unverified" },
  { id: "moderation", label: "Moderation", icon: Gavel, group: "Security", keywords: "jail mute invoke hardban restricted commands punishments" },
  { id: "setup-access", label: "Setup & access", icon: KeyRound, group: "Configuration", keywords: "permissions staff alias ignore disabled commands roles channels" },
  { id: "setup-filters", label: "Chat filters", icon: Filter, group: "Configuration", keywords: "words links invites spam caps mentions regex automod" },
  { id: "setup-channels", label: "Channels", icon: Hash, group: "Configuration", keywords: "sticky image only honeypot pins badge pagination autoresponder" },
  { id: "setup-backups", label: "Backups", icon: Archive, group: "Configuration", keywords: "backup restore config" },
  { id: "community", label: "Community", icon: PartyPopper, group: "Configuration", keywords: "birthdays timezone" },
  { id: "community-data", label: "Tags & reminders", icon: Tags, group: "Configuration", keywords: "tags reminders highlights" },
  { id: "levels-xp", label: "Level Rewards", icon: Trophy, group: "Configuration", keywords: "levels rewards multipliers xp rate ignored event" },
  { id: "levels-roles", label: "Role restore", icon: BadgeCheck, group: "Configuration", keywords: "autorole delay screening restore" },
  { id: "giveaways", label: "Giveaways", icon: Gift, group: "Configuration", keywords: "giveaway raffle prize winners blacklist" },
  { id: "bump", label: "Bump Reminder", icon: BellRing, group: "Configuration", keywords: "disboard bumpreminder" },
  { id: "clownboard", label: "Clownboard", icon: Laugh, group: "Configuration", keywords: "reaction board" },
  { id: "counters", label: "Counters", icon: Gauge, group: "Configuration", keywords: "member count voice channel stats" },
  { id: "timers", label: "Timers", icon: Timer, group: "Configuration", keywords: "scheduled recurring messages" },
  { id: "triggers", label: "Reaction Triggers", icon: Zap, group: "Configuration", keywords: "autoreact emoji word" },
  { id: "sticky-roles", label: "Sticky Roles", icon: Pin, group: "Configuration", keywords: "rejoin restore roles stickyrole" },
  { id: "economy", label: "Economy", icon: Coins, group: "Configuration", keywords: "shop currency cooldowns counting games coins" },
  { id: "security", label: "Antinuke", icon: ShieldCheck, group: "Security", keywords: "quarantine trusted whitelist logs account age" },
  { id: "tickets", label: "Tickets", icon: Ticket, group: "Security", keywords: "topics priority transcripts staff blacklist" },
  { id: "social", label: "Social feeds", icon: Rss, group: "Integrations", keywords: "feeds reposter youtube tiktok twitch kick telegram mastodon bluesky pinterest reddit soundcloud snapchat alerts" },
  { id: "network", label: "Connections", icon: NetworkIcon, group: "Integrations", keywords: "bots status lowest 2 3 4 vanity network invite" },
] as const satisfies readonly { id: string; label: string; icon: LucideIcon; group: string; keywords: string }[]

export type ExtTab = (typeof extTabs)[number]["id"]
export const isExtTab = (id: string): id is ExtTab => extTabs.some(t => t.id === id)

export function ExtPanel({ tab, guildId }: { tab: ExtTab; guildId: string }) {
  switch (tab) {
    case "leaderboard": return <DiscordGuide title="tab.leaderboard" hint="guide.leaderboard" commands={["/leaderboard", "/leaderboard page:2"]} />
    case "permissions": return <DiscordGuide title="tab.permissions" hint="guide.permissions" commands={["/fakepermissions list", "/fakepermissions add", "/fakepermissions remove"]} />
    case "voice": return <Voice guildId={guildId} />
    case "profile": return <Profile guildId={guildId} />
    case "boosters": case "reactions": case "button-roles": case "dropdown-roles": case "sticky-roles":
      return <Roles key={tab} guildId={guildId} view={tab} />
    case "autoresponder": return <Autoresponder guildId={guildId} />
    case "aliases": return <SetupAccess guildId={guildId} aliases />
    case "suggestions": return <Suggestions guildId={guildId} />
    case "confessions": return <Confessions guildId={guildId} />
    case "joindm": return <JoinDm guildId={guildId} />
    case "clownboard": return <Board guildId={guildId} kind="clownboard" />
    case "music": return <MusicPage guildId={guildId} />
    case "verification": return <Verification guildId={guildId} />
    case "moderation": return <Moderation guildId={guildId} />
    case "setup-access": return <SetupAccess guildId={guildId} />
    case "setup-filters": return <ChatFilters guildId={guildId} />
    case "webhooks": return <Webhooks guildId={guildId} />
    case "setup-channels": return <SetupChannels guildId={guildId} />
    case "setup-backups": return <SetupBackups guildId={guildId} />
    case "community": return <Community guildId={guildId} />
    case "community-data": return <CommunityData guildId={guildId} />
    case "levels-xp": return <LevelsXp guildId={guildId} />
    case "levels-roles": return <LevelsRoles guildId={guildId} />
    case "giveaways": return <Giveaways guildId={guildId} />
    case "bump": case "counters": case "timers": case "triggers":
      return <Automation guildId={guildId} view={tab} />
    case "economy": return <Economy guildId={guildId} />
    case "security": return <Security guildId={guildId} />
    case "tickets": return <TicketsExtra guildId={guildId} />
    case "social": return <Social guildId={guildId} />
    case "network": return <Network guildId={guildId} />
  }
}

function DiscordGuide({ title, hint, commands }: { title: string; hint: ExtKey; commands: string[] }) {
  const t = useMessages(extMessages)
  const shared = useT()
  return <Page title={shared(title)} hint={t(hint)}>
    <Card title={t("guide.title")} hint={t("guide.hint")}>
      {commands.map(command => <code key={command} className="block rounded-lg bg-brand-500/10 p-3 text-sm text-brand-200">{command}</code>)}
    </Card>
  </Page>
}
