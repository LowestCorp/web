import { urls } from "@/lib/site/env"
import { UserMenu } from "./user-menu"
import { DiscordButton } from "./discord-button"
import Link from "next/link"
import Image from "next/image"
import { Logo } from "@/components/site/settings"
import { Msg } from "./msg"
import "./panel.css"

export type Identity = { id: string; username: string; global_name?: string | null; avatar: string | null }
export type Guild = { id: string; name: string; icon: string | null; role?: "Owner" | "Manager" }

export function GuildIcon({ guild }: { guild: Guild }) {
  return guild.icon
    ? <Image src={`https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.png?size=128`} width={48} height={48} className="shrink-0 rounded-2xl" alt="" />
    : <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-500/25 font-display text-lg text-brand-100">
        {guild.name.split(/\s+/).slice(0, 2).map(s => Array.from(s)[0]).join("").toUpperCase()}
      </span>
}

export function AccountBar({ user }: { user: Identity }) {
  return <header className="ui-glass relative z-20 mt-3 flex items-center justify-between gap-4 rounded-full py-2 pl-5 pr-2">
    <Link href="/" className="flex shrink-0 items-center gap-2 font-display text-xl font-semibold"><span aria-hidden="true"><Logo size={32} /></span>lowest</Link>
    <UserMenu user={user} header />
  </header>
}

export function SignIn({ error, href = "/auth/discord", lead, home = urls.site }: { error?: string; href?: string; lead?: React.ReactNode; home?: string }) {
  const dot = "absolute h-1 w-1 rounded-full bg-brand-200/40"
  const legal = "transition hover:text-white"
  return <section className="relative grid min-h-[100svh] place-items-center overflow-hidden px-5 py-12 text-center">
    <span aria-hidden="true" className="ui-sky-stars" />
    <div className="relative w-full max-w-[474px]">
      <Link href={home} className="mb-10 inline-flex items-center gap-3 font-display text-3xl font-semibold">
        <Logo size={40} className="drop-shadow-[0_0_22px_#9577dc66]" />lowest
      </Link>
      <div className="ui-hairline ap-in rounded-[40px] bg-white/[0.015] p-[11px] shadow-[0_30px_90px_-40px_rgba(155,127,224,0.7)]">
        <div className="ui-hairline grid min-h-[440px] place-content-center justify-items-center rounded-[31px] bg-gradient-to-b from-[#1a1234] to-[#0c0917] px-6 py-12 sm:px-8">
          {["left-7 top-7", "right-7 top-7", "bottom-7 left-7", "bottom-7 right-7"].map(corner => <span key={corner} aria-hidden="true" className={`${dot} ${corner}`} />)}
          <h1 className="ui-title text-balance font-display text-xl font-semibold leading-8">{lead ?? <Msg k="signin.lead" />}</h1>
          {error && <p role="alert" className="mt-5 rounded-xl bg-amber-300/10 p-3 text-sm text-amber-100">
            <Msg k={error === "unavailable" || error === "config" ? "signin.unconfigured" : "signin.failed"} />
          </p>}
          <div className="mt-8 w-[210px]"><DiscordButton href={href}><Msg k="signin.continue" /></DiscordButton></div>
          <p className="mt-5 text-xs text-white/45"><Msg k="signin.new" /> <Link className="font-semibold text-brand-200 hover:text-brand-100" href="/invite"><Msg k="signin.add" /></Link></p>
        </div>
      </div>
      <nav className="mt-[11px] flex justify-center gap-5 text-xs font-bold text-white/45">
        <Link className={legal} href="/terms"><Msg k="signin.terms" /></Link><span aria-hidden="true">•</span>
        <Link className={legal} href="/privacy"><Msg k="signin.privacy" /></Link>
      </nav>
    </div>
  </section>
}
