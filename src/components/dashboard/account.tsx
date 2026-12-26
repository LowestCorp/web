import { UserMenu } from "./user-menu"
import { DiscordButton } from "./discord-button"
import Link from "next/link"
import Image from "next/image"
import { Logo } from "@/components/site/settings"
import { Starfield } from "@/components/site/starfield"
import { Msg } from "./msg"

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
  return <header className="flex items-center justify-between gap-4 py-6">
    <Link href="/" className="flex items-center gap-2 font-display text-xl font-semibold"><span aria-hidden="true"><Logo size={32} /></span>lowest</Link>
    <UserMenu user={user} header />
  </header>
}

export function SignIn({ error, href = "/auth/discord", lead, home = "/" }: { error?: string; href?: string; lead?: React.ReactNode; home?: string }) {
  const dot = "absolute h-1 w-1 rounded-full bg-brand-200/40"
  const legal = "transition hover:text-white"
  return <section className="relative grid min-h-[100svh] place-items-center overflow-hidden px-5 py-12 text-center">
    <Starfield density={0.00003} />
    <div className="relative w-full max-w-[460px]">
      <Link href={home} className="mb-10 inline-flex items-center gap-3 font-display text-3xl font-semibold">
        <Logo size={40} className="drop-shadow-[0_0_22px_#9577dc66]" />lowest
      </Link>
      <div className="rounded-[40px] border border-white/[0.03] bg-white/[0.01] p-2 shadow-2xl">
        <div className="relative grid min-h-[470px] place-content-center justify-items-center rounded-[34px] border border-brand-200/10 bg-gradient-to-b from-[#110d1b] to-[#0c0914] px-6 py-12 sm:px-12">
          {["left-7 top-7", "right-7 top-7", "bottom-7 left-7", "bottom-7 right-7"].map(corner => <span key={corner} aria-hidden="true" className={`${dot} ${corner}`} />)}
          <h1 className="text-[17px] font-semibold leading-7 text-white/85">{lead ?? <Msg k="signin.lead" />}</h1>
          {error && <p role="alert" className="mt-5 rounded-xl bg-amber-300/10 p-3 text-sm text-amber-100">
            <Msg k={error === "unavailable" || error === "config" ? "signin.unconfigured" : "signin.failed"} />
          </p>}
          <div className="mt-8 w-[210px]"><DiscordButton href={href}><Msg k="signin.continue" /></DiscordButton></div>
          <p className="mt-5 text-xs text-white/45"><Msg k="signin.new" /> <Link className="font-semibold text-brand-200 hover:text-brand-100" href="/invite"><Msg k="signin.add" /></Link></p>
        </div>
      </div>
      <nav className="mt-7 flex justify-center gap-4 text-xs font-medium text-white/45">
        <Link className={legal} href="/terms"><Msg k="signin.terms" /></Link><span aria-hidden="true">•</span>
        <Link className={legal} href="/privacy"><Msg k="signin.privacy" /></Link>
      </nav>
    </div>
  </section>
}

export function Locked({ user }: { user: Identity }) {
  return <div className="mx-auto max-w-[1180px] px-5 pb-20">
    <AccountBar user={user} />
    <section className="mx-auto mt-16 max-w-[460px] rounded-[34px] border border-brand-200/10 bg-gradient-to-b from-[#110d1b] to-[#0c0914] px-6 py-14 text-center sm:px-12">
      <h1 className="font-display text-2xl font-semibold"><Msg k="locked.title" /></h1>
      <p className="mt-3 text-sm leading-6 text-white/60"><Msg k="locked.lead" /></p>
      <Link href="/donator" className="mt-8 inline-block rounded-full bg-brand-500 px-7 py-3 text-sm font-semibold transition hover:bg-brand-600"><Msg k="locked.how" /></Link>
    </section>
  </div>
}
