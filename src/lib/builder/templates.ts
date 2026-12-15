import { Message } from "./types"
import { fromScript } from "./script"

export interface Template {
  id: string
  name: string
  description: string
  category: "Members" | "Community" | "Tickets" | "Announcements"
  /** Feature del builder que se elige al abrirla (ver FEATURES). */
  feature: string
  script: string
  build: () => Message
}

const t = (x: Omit<Template, "build">): Template => ({ ...x, build: () => fromScript(x.script) })

export const TEMPLATES: Template[] = [
  t({
    id: "welcome",
    name: "Welcome",
    description: "Greet new members when they join your server.",
    category: "Members",
    feature: "welcome",
    script:
      "{embed}$v{color: #7c5cbf}$v{message: Welcome {user.mention}!}$v{author: {guild.name} && {guild.icon}}$v{title: You made it, {user.display_name}}$v{description: You're our **{user.join_position_suffix}** member. Read the rules, pick your roles and say hi.}$v{field: Start here && Read the rules first && inline}$v{field: Roles && Pick what you're into && inline}$v{thumbnail: {user.avatar}}$v{footer: Joined {date.now_short}}$v{timestamp}$v{button: green && Say hi && 👋 && reply: Welcome in, {user.mention}!}",
  }),
  t({
    id: "goodbye",
    name: "Goodbye",
    description: "Let everyone know when someone leaves.",
    category: "Members",
    feature: "goodbye",
    script: "{container}{color: #4e3a7a}{content: **{user.name}** left **{guild.name}** 👋\n-# We're now {guild.count} members.}{/container}",
  }),
  t({
    id: "boost",
    name: "Boost",
    description: "Thank members who boost the server.",
    category: "Members",
    feature: "boost",
    script:
      "{container}{color: #f47fff}{content: ### Thanks for boosting, {user.display_name}!\n{guild.name} now has **{guild.boost_count}** boosts and is at level **{guild.boost_tier}**.}{thumbnail: {user.avatar}}{separator}{content: -# Boosting since {user.boost_since}}{/container}",
  }),
  t({
    id: "level-up",
    name: "Level Up",
    description: "Celebrate when a member reaches a new level.",
    category: "Members",
    feature: "level",
    script: "{embed}$v{color: #7c5cbf}$v{message: {user.mention}}$v{description: 🎉 You reached **level {level}**!}$v{thumbnail: {user.avatar}}",
  }),
  t({
    id: "rules",
    name: "Rules",
    description: "A clean rules panel for your server.",
    category: "Community",
    feature: "message",
    script:
      "{container}{color: #7c5cbf}{content: ## {guild.name} rules\nBreaking these can get you muted or banned.}{thumbnail: {guild.icon}}{separator}{content: **1. Be respectful**\n> No harassment, hate speech or drama.\n**2. No spam**\n> Don't flood chats, mention spam or self promote.\n**3. Keep it safe**\n> No NSFW, gore or anything illegal.\n**4. Follow Discord's rules**\n> [Terms](https://discord.com/terms) and [Guidelines](https://discord.com/guidelines).}{separator}{content: -# Last updated {date.now_short}}{/container}",
  }),
  t({
    id: "roles",
    name: "Pick your roles",
    description: "A menu people use to read about each role.",
    category: "Community",
    feature: "message",
    script:
      "{container}{color: #7c5cbf}{content: ### Pick your roles\nChoose what you're into to learn more.}{select1}{select: 1 && Choose a role && 1 && 1 && enabled}{option: 1 && Gaming && Game nights and LFG && 🎮 && reply: Ask a mod for **Gaming** to join game nights!}{option: 2 && Music && Share what you listen to && 🎧 && reply: Ask a mod for **Music** to see the music channels!}{/container}",
  }),
  t({
    id: "announcement",
    name: "Announcement",
    description: "Share news with a banner and a link.",
    category: "Announcements",
    feature: "message",
    script:
      "{container}{color: #7c5cbf}{content: -# Announcement\n## Something new is here\nWrite what changed and why people should care.}{image: {guild.banner}}{button1}{button: link && row && 1 && Read more && 📰 && https://lowest.pro}{/container}",
  }),
  t({
    id: "classic",
    name: "Classic embed",
    description: "A simple embed with fields and a footer.",
    category: "Announcements",
    feature: "message",
    script:
      "{embed}$v{color: #7c5cbf}$v{author: {guild.name} && {guild.icon}}$v{title: Title}$v{description: Write something here.}$v{field: Field && Value && inline}$v{field: Another && Value && inline}$v{footer: {guild.name}}$v{timestamp}",
  }),
  t({
    id: "ticket-panel",
    name: "Support panel",
    description: "Point people to the right place for help.",
    category: "Tickets",
    feature: "message",
    script:
      "{embed}$v{color: #5865f2}$v{author: {guild.name} Support && {guild.icon}}$v{title: Need help?}$v{description: Press the button and a staff member will answer you.\n-# Please don't ask for roles here.}$v{button: blurple && Get help && 📩 && reply: A staff member will be with you soon, {user.mention}.}",
  }),
]

export const TEMPLATE_CATEGORIES = ["Members", "Community", "Tickets", "Announcements"] as const
