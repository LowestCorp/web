import { Message } from "./types"
import { fromScript } from "./script"

export const TEMPLATE_CATEGORIES = ["Members", "Channels", "Community", "Moderation", "Tickets"] as const
export type TemplateCategory = (typeof TEMPLATE_CATEGORIES)[number]

export interface Template {
  id: string
  name: string
  description: string
  category: TemplateCategory
  /** Nombre del icono (ver TEMPLATE_ICONS en la página del builder). */
  icon: string
  /** Feature del builder que se elige al abrirla (ver FEATURES). */
  feature: string
  script: string
  build: () => Message
}

const t = (x: Omit<Template, "build">): Template => ({ ...x, build: () => fromScript(x.script) })

export const TEMPLATES: Template[] = [
  /* ───────── Members ───────── */
  t({
    id: "welcome",
    name: "Welcome",
    description: "Greet new members when they join your server.",
    category: "Members",
    icon: "hand",
    feature: "welcome",
    script:
      "{embed}$v{color: #7c5cbf}$v{message: Welcome {user.mention}!}$v{author: {guild.name} && {guild.icon}}$v{title: You made it, {user.display_name}}$v{description: You're member #{guild.count}. Read the rules, pick your roles, and say hi.}$v{field: Start here && Read the rules first && inline}$v{field: Roles && Pick what you're into && inline}$v{thumbnail: {user.avatar}}$v{footer: Joined {date.now_short}}$v{timestamp}$v{button: green && Say hi && 👋 && reply: Welcome in, {user.mention}!}",
  }),
  t({
    id: "goodbye",
    name: "Goodbye",
    description: "Say goodbye when members leave your server.",
    category: "Members",
    icon: "leave",
    feature: "goodbye",
    script: "{content: **{user.name}** left **{guild.name}**. 👋\n-# We're now {guild.count} members.}",
  }),
  t({
    id: "boost",
    name: "Boost",
    description: "Thank members when they boost your server.",
    category: "Members",
    icon: "gem",
    feature: "boost",
    script:
      "{embed}$v{color: #f47fff}$v{message: {user.mention}}$v{title: Thank you for boosting! 💎}$v{description: **{guild.name}** now has **{guild.boost_count}** boosts and is at **Level {guild.boost_tier}**.\n-# Boosting since {user.boost_since}}$v{thumbnail: {user.avatar}}",
  }),
  t({
    id: "level-up",
    name: "Level Up",
    description: "Congratulate members when they reach a new level.",
    category: "Members",
    icon: "level",
    feature: "level",
    script: "{embed}$v{color: #57f287}$v{message: {user.mention}}$v{description: 🎉 You reached **level {level}**!}",
  }),
  t({
    id: "member-milestone",
    name: "Member Milestone",
    description: "Celebrate when the server hits a member count.",
    category: "Members",
    icon: "users",
    feature: "welcome",
    script:
      "{container}{color: #7c5cbf}{content: ### 🎉 {guild.count} members!\n{user.mention} just became member **#{guild.count}** of **{guild.name}**. Thanks for being here.}{thumbnail: {guild.icon}}{/container}",
  }),

  /* ───────── Channels ───────── */
  t({
    id: "auto-responder",
    name: "Auto Responder",
    description: "Reply automatically when someone says a trigger.",
    category: "Channels",
    icon: "reply",
    feature: "autoresponder",
    script: "{content: Hey {user.mention}, here's the invite: **discord.gg/4K24dquaGz** 💜}",
  }),
  t({
    id: "channel-info",
    name: "Channel Info",
    description: "Explain what a channel is for, pinned at the top.",
    category: "Channels",
    icon: "hash",
    feature: "message",
    script:
      "{container}{color: #5865f2}{content: ### #{channel.name}\nThis channel is for sharing what you're working on. Keep it on topic and give feedback when you can.}{separator}{content: -# Off topic goes to the general chat}{/container}",
  }),
  t({
    id: "bump-reminder",
    name: "Bump Reminder",
    description: "Remind your members to bump the server.",
    category: "Channels",
    icon: "bell",
    feature: "message",
    script:
      "{embed}$v{color: #7c5cbf}$v{title: Time to bump!}$v{description: Help **{guild.name}** grow by running `/bump`. It only takes a second.}$v{footer: Thanks for the support 💜}",
  }),
  t({
    id: "voicemaster",
    name: "VoiceMaster",
    description: "Tell members how to make their own voice channel.",
    category: "Channels",
    icon: "mic",
    feature: "message",
    script:
      "{container}{color: #7c5cbf}{content: ### Your own channel\nJoin **Join to Create** and a voice channel is made for you. Use the panel to lock, hide, rename or set a limit.}{separator}{content: -# The channel is deleted when everyone leaves}{/container}",
  }),

  /* ───────── Community ───────── */
  t({
    id: "rules",
    name: "Rules",
    description: "A clean rules panel for your server.",
    category: "Community",
    icon: "scroll",
    feature: "message",
    script:
      "{container}{color: #7c5cbf}{content: ## {guild.name} rules\nBreaking these can get you muted or banned.}{thumbnail: {guild.icon}}{separator}{content: **1. Be respectful**\n> No harassment, hate speech or drama.\n**2. No spam**\n> Don't flood chats, mention spam or self promote.\n**3. Keep it safe**\n> No NSFW, gore or anything illegal.\n**4. Follow Discord's rules**\n> [Terms](https://discord.com/terms) and [Guidelines](https://discord.com/guidelines).}{separator}{content: -# Last updated {date.now_short}}{/container}",
  }),
  t({
    id: "roles",
    name: "Pick your roles",
    description: "A menu people use to read about each role.",
    category: "Community",
    icon: "tags",
    feature: "message",
    script:
      "{container}{color: #7c5cbf}{content: ### Pick your roles\nChoose what you're into to learn more.}{select1}{select: 1 && Choose a role && 1 && 1 && enabled}{option: 1 && Gaming && Game nights and LFG && 🎮 && reply: Ask a mod for **Gaming** to join game nights!}{option: 2 && Music && Share what you listen to && 🎧 && reply: Ask a mod for **Music** to see the music channels!}{/container}",
  }),
  t({
    id: "announcement",
    name: "Announcement",
    description: "Share news with a banner and a link.",
    category: "Community",
    icon: "megaphone",
    feature: "message",
    script:
      "{container}{color: #7c5cbf}{content: -# Announcement\n## Something new is here\nWrite what changed and why people should care.}{image: {guild.banner}}{button1}{button: link && row && 1 && Read more && 📰 && https://lowest.pro}{/container}",
  }),
  t({
    id: "giveaway",
    name: "Giveaway",
    description: "Announce a giveaway with the prize and how to enter.",
    category: "Community",
    icon: "gift",
    feature: "message",
    script:
      "{embed}$v{color: #fee75c}$v{title: 🎁 Giveaway}$v{description: **Prize:** Nitro\n**Ends:** {date.timestamp}\n\nPress the button to enter!}$v{footer: Hosted by {guild.name}}$v{button: green && Enter && 🎉 && reply: You're in, {user.mention}! Good luck 🍀}",
  }),
  t({
    id: "event",
    name: "Event",
    description: "Invite people to a server event.",
    category: "Community",
    icon: "calendar",
    feature: "message",
    script:
      "{container}{color: #eb459e}{content: ### 🎮 Game night\n**When:** Saturday at 8 PM\n**Where:** the voice channels\nBring friends, everyone is welcome.}{button1}{button: blurple && row && 1 && I'm in && ✋ && reply: See you there, {user.mention}!}{/container}",
  }),
  t({
    id: "classic",
    name: "Classic embed",
    description: "A simple embed with fields and a footer.",
    category: "Community",
    icon: "layout",
    feature: "message",
    script:
      "{embed}$v{color: #7c5cbf}$v{author: {guild.name} && {guild.icon}}$v{title: Title}$v{description: Write something here.}$v{field: Field && Value && inline}$v{field: Another && Value && inline}$v{footer: {guild.name}}$v{timestamp}",
  }),

  /* ───────── Moderation ───────── */
  t({
    id: "lockdown",
    name: "Lockdown",
    description: "Let members know the server is locked for now.",
    category: "Moderation",
    icon: "lock",
    feature: "message",
    script:
      "{container}{color: #ed4245}{content: ### 🔒 Server locked\nWe're dealing with a raid. Channels are locked for a few minutes, please don't DM the staff.}{separator}{content: -# We'll unlock as soon as it's safe}{/container}",
  }),
  t({
    id: "warning",
    name: "Warning",
    description: "A public reminder when people break the rules.",
    category: "Moderation",
    icon: "alert",
    feature: "message",
    script: "{embed}$v{color: #fee75c}$v{title: ⚠️ Heads up}$v{description: Please keep this channel on topic and respectful. Repeated breaks will get you muted.}$v{footer: {guild.name} staff}",
  }),
  t({
    id: "appeal",
    name: "Ban Appeal",
    description: "Explain how banned members can appeal.",
    category: "Moderation",
    icon: "gavel",
    feature: "message",
    script:
      "{embed}$v{color: #5865f2}$v{title: Appeal a ban}$v{description: Think your ban was a mistake? Fill the form and a moderator will review it within 48 hours.}$v{button: link && Appeal && 📝 && https://forms.gle}",
  }),

  /* ───────── Tickets ───────── */
  t({
    id: "ticket-panel",
    name: "Support panel",
    description: "Point people to the right place for help.",
    category: "Tickets",
    icon: "ticket",
    feature: "message",
    script:
      "{embed}$v{color: #5865f2}$v{author: {guild.name} Support && {guild.icon}}$v{title: Need help?}$v{description: Press the button and a staff member will answer you.\n-# Please don't ask for roles here.}$v{button: blurple && Get help && 📩 && reply: A staff member will be with you soon, {user.mention}.}",
  }),
  t({
    id: "ticket-greeting",
    name: "Ticket Greeting",
    description: "The first message people see in a new ticket.",
    category: "Tickets",
    icon: "inbox",
    feature: "message",
    script:
      "{container}{color: #5865f2}{content: ### Hey {user.display_name} 👋\nThanks for reaching out. Tell us what you need and a staff member will reply soon.}{separator}{content: -# Please don't ping staff}{/container}",
  }),
  t({
    id: "staff-apply",
    name: "Staff Application",
    description: "Open applications for new staff.",
    category: "Tickets",
    icon: "clipboard",
    feature: "message",
    script:
      "{embed}$v{color: #57f287}$v{title: We're hiring staff}$v{description: You need to be active, 16+ and know the rules. Press the button to learn how to apply.}$v{button: green && Apply && ✍️ && reply: Open a ticket and write **staff application**, {user.mention}!}",
  }),
]
