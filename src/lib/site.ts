export const site = {
  name: "lowest",
  url: "https://lowest.pro",
  discord: process.env.NEXT_PUBLIC_SUPPORT_URL || "https://discord.gg/4K24dquaGz",
  invite: process.env.NEXT_PUBLIC_INVITE_URL || "https://discord.com/oauth2/authorize?client_id=1449779503546241197",
  api: "/api/lowest",
  docs: process.env.NEXT_PUBLIC_DOCS_URL || "https://docs.lowest.pro",
}

export const nav = [
  { href: "/commands", label: "Commands" },
  { href: "/status", label: "Status" },
  { href: "/builder", label: "Builder" },
  { href: process.env.NEXT_PUBLIC_DOCS_URL || "https://docs.lowest.pro", label: "Docs" },
  { href: "/faq", label: "FAQ" },
]
