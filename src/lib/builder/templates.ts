import { Message, uid } from "./types"

export interface Template {
  id: string
  name: string
  description: string
  category: "Members" | "Community" | "Tickets" | "Announcements"
  feature: "embed" | "welcome" | "goodbye" | "boost"
  build: () => Message
}

const purple = "#7c5cbf"

export const TEMPLATES: Template[] = [
  {
    id: "welcome",
    name: "Welcome",
    description: "Greet new members when they join your server.",
    category: "Members",
    feature: "welcome",
    build: () => ({
      content: "",
      parts: [
        { id: uid(), type: "text", content: "Welcome {user.mention}!" },
        {
          id: uid(),
          type: "container",
          color: purple,
          children: [
            { id: uid(), type: "section", content: "-# {guild.name}\n### You made it, {user.display_name}\nYou're member **#{guild.count}**. Read the rules, pick your roles and say hi.", thumbnail: "{user.avatar}" },
            { id: uid(), type: "separator", divider: true, spacing: "small" },
            { id: uid(), type: "text", content: "**Start here**\n> Read the rules first\n**Roles**\n> Pick what you're into" },
            { id: uid(), type: "separator", divider: true, spacing: "small" },
            { id: uid(), type: "text", content: "-# Joined {date.now_short}" },
          ],
        },
      ],
    }),
  },
  {
    id: "goodbye",
    name: "Goodbye",
    description: "Let everyone know when someone leaves.",
    category: "Members",
    feature: "goodbye",
    build: () => ({
      content: "",
      parts: [
        {
          id: uid(),
          type: "container",
          color: "#4e3a7a",
          children: [{ id: uid(), type: "text", content: "**{user.name}** left **{guild.name}** 👋\n-# We're now {guild.count} members." }],
        },
      ],
    }),
  },
  {
    id: "boost",
    name: "Boost",
    description: "Thank members who boost the server.",
    category: "Members",
    feature: "boost",
    build: () => ({
      content: "",
      parts: [
        { id: uid(), type: "text", content: "{user.mention}" },
        {
          id: uid(),
          type: "container",
          color: "#f47fff",
          children: [
            { id: uid(), type: "section", content: "### Thank you for boosting! 💎\n**{guild.name}** now has **{guild.boost_count}** boosts and is at **level {guild.boost_tier}**.", thumbnail: "{user.avatar}" },
          ],
        },
      ],
    }),
  },
  {
    id: "rules",
    name: "Rules",
    description: "A clean rules panel with a link to your guidelines.",
    category: "Community",
    feature: "embed",
    build: () => ({
      content: "",
      parts: [
        {
          id: uid(),
          type: "container",
          color: purple,
          children: [
            { id: uid(), type: "text", content: "## 📜 Server rules" },
            { id: uid(), type: "separator", divider: true, spacing: "small" },
            { id: uid(), type: "text", content: "**1.** Be respectful to everyone\n**2.** No spam, ads or self promotion\n**3.** Keep content in the right channels\n**4.** Follow Discord's Terms of Service" },
            { id: uid(), type: "separator", divider: false, spacing: "small" },
            { id: uid(), type: "buttons", buttons: [{ label: "Discord ToS", url: "https://discord.com/terms" }] },
          ],
        },
      ],
    }),
  },
  {
    id: "roles",
    name: "Roles info",
    description: "Explain the roles members can get.",
    category: "Community",
    feature: "embed",
    build: () => ({
      content: "",
      parts: [
        {
          id: uid(),
          type: "container",
          color: purple,
          children: [
            { id: uid(), type: "text", content: "## Roles\nReact or use the menu below to pick your roles." },
            { id: uid(), type: "separator", divider: true, spacing: "small" },
            { id: uid(), type: "text", content: "🎮 **Gamer** — game nights and LFG\n🎵 **Music** — listening parties\n📢 **Updates** — server announcements" },
          ],
        },
      ],
    }),
  },
  {
    id: "announcement",
    name: "Announcement",
    description: "Big news with an image and a link.",
    category: "Announcements",
    feature: "embed",
    build: () => ({
      content: "",
      parts: [
        {
          id: uid(),
          type: "container",
          color: purple,
          children: [
            { id: uid(), type: "text", content: "-# announcement\n# Something new is here\nWrite the details of your announcement here. Keep it short and clear." },
            { id: uid(), type: "gallery", items: [{ url: "https://lowest.pro/lowest.png" }] },
            { id: uid(), type: "buttons", buttons: [{ label: "Learn more", url: "https://lowest.pro" }] },
          ],
        },
      ],
    }),
  },
  {
    id: "tickets",
    name: "Ticket panel",
    description: "Tell members how to open a support ticket.",
    category: "Tickets",
    feature: "embed",
    build: () => ({
      content: "",
      parts: [
        {
          id: uid(),
          type: "container",
          color: purple,
          children: [
            { id: uid(), type: "section", content: "### Need help?\nOpen a ticket and a staff member will be with you shortly.", thumbnail: "{guild.icon}" },
            { id: uid(), type: "separator", divider: true, spacing: "small" },
            { id: uid(), type: "text", content: "-# Please don't open tickets for no reason." },
          ],
        },
      ],
    }),
  },
  {
    id: "classic",
    name: "Classic embed",
    description: "A regular embed with fields, footer and timestamp.",
    category: "Announcements",
    feature: "embed",
    build: () => ({
      content: "",
      parts: [
        {
          id: uid(),
          type: "embed",
          color: purple,
          author: { name: "{guild.name}", icon: "{guild.icon}" },
          title: "Embed title",
          description: "Describe something here. **Markdown** works.",
          fields: [
            { name: "Field", value: "Value", inline: true },
            { name: "Another", value: "Value", inline: true },
          ],
          footer: { text: "lowest" },
          timestamp: true,
        },
      ],
    }),
  },
]

export const TEMPLATE_CATEGORIES = ["Members", "Community", "Tickets", "Announcements"] as const
