"use client"

import { urls } from "@/lib/site/env"
import * as Menu from "@radix-ui/react-dropdown-menu"
import { BookOpen, ChevronsUpDown, Crown, Headphones, LayoutGrid, LogOut, Palette, Settings, WandSparkles } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import type { Identity } from "./account"
import { useMessages } from "@/components/site/locale"
import { dashMessages } from "@/lib/i18n/areas/dashboard-core"

const links = [
  ["menu.servers", "/dashboard", LayoutGrid],
  ["menu.studio", "/dashboard/studio", WandSparkles],
  ["menu.whiteLabel", "/dashboard/white-label", Palette],
  ["menu.settings", "/dashboard/settings", Settings],
  ["menu.premium", "/dashboard/premium", Crown],
  ["menu.docs", urls.docs, BookOpen],
  ["menu.support", urls.support, Headphones],
] as const

const item = "flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-sm outline-none data-[highlighted]:bg-brand-500/15"

export function UserMenu({ user, header = false }: { user: Identity; header?: boolean }) {
  const t = useMessages(dashMessages)
  return <Menu.Root>
    <Menu.Trigger className={`flex w-full min-w-0 max-w-56 items-center gap-2 ${header ? "rounded-full pr-4" : "rounded-2xl"} border border-line bg-white/[.03] p-2.5 text-left hover:bg-white/[.06] focus-visible:ring-2 focus-visible:ring-brand-400`}>
      {user.avatar
        ? <Image alt="" width={34} height={34} className="rounded-full" src={`https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=64`} />
        : <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-500/30">{user.username[0]}</span>}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium">{user.global_name || user.username}</span>
        <span className="block truncate text-xs text-white/50">@{user.username}</span>
      </span>
      <ChevronsUpDown size={16} className="text-white/50" />
    </Menu.Trigger>
    <Menu.Portal>
      <Menu.Content side={header ? "bottom" : "top"} align={header ? "end" : "start"} sideOffset={8} collisionPadding={8}
        className="z-[80] max-h-[var(--radix-dropdown-menu-content-available-height)] w-56 overflow-auto rounded-2xl border border-line-strong bg-[#14111d] p-1.5 shadow-2xl">
        {links.map(([key, href, Icon]) => <Menu.Item key={href} asChild>
          <Link href={href} prefetch={false} {...(href.startsWith("https:") && { target: "_blank", rel: "noopener noreferrer" })} className={item}>
            <Icon size={16} className="text-brand-200" />{t(key)}
          </Link>
        </Menu.Item>)}
        <Menu.Separator className="my-1 h-px bg-white/10" />
        <form action="/auth/logout" method="post">
          <Menu.Item asChild onSelect={e => e.preventDefault()}>
            <button type="submit" className={`${item} text-rose-400`}><LogOut size={16} />{t("menu.logout")}</button>
          </Menu.Item>
        </form>
      </Menu.Content>
    </Menu.Portal>
  </Menu.Root>
}
