import { urls } from "@/lib/site/env"

export const site = {
  name: "lowest",
  url: urls.site,
  discord: urls.support,
  invite: urls.invite,
  api: "/api/lowest",
  docs: urls.docs,
}

export const nav = [
  { href: "/commands", label: "Commands" },
  { href: "/status", label: "Status" },
  { href: "/builder", label: "Builder" },
  { href: urls.docs, label: "Docs" },
  { href: "/faq", label: "FAQ" },
]
