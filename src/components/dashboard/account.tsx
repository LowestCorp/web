import { UserMenu } from "./user-menu"
import Link from "next/link"
import Image from "next/image"
import { ArrowLeft } from "lucide-react"
import { Logo } from "@/components/site/settings"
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

export function SignIn({ error }: { error?: string }) {
  return <section className="grid min-h-[100svh] place-items-center px-5 py-12 text-center">
    <div className="w-full max-w-[420px]">
      <div className="rounded-[28px] border border-brand-200/10 bg-gradient-to-b from-[#191327] to-[#0d0a14] px-6 py-10 shadow-2xl sm:px-10">
        <Logo size={78} className="mx-auto mb-6 drop-shadow-[0_0_26px_#9577dc66]" />
        <h1 className="font-display text-3xl font-bold tracking-tight"><Msg k="signin.title" /></h1>
        <p className="mb-7 mt-3 text-sm leading-6 text-white/60"><Msg k="signin.lead" /></p>
        {error && <p role="alert" className="mb-4 rounded-xl bg-amber-300/10 p-3 text-sm text-amber-100">
          <Msg k={error === "unavailable" || error === "config" ? "signin.unconfigured" : "signin.failed"} />
        </p>}
        <a href="/auth/discord" className="flex items-center justify-center gap-2.5 rounded-xl bg-brand-500 py-3.5 text-sm font-semibold shadow-lg shadow-brand-500/20 transition hover:bg-brand-600">
          <svg aria-hidden="true" width="21" viewBox="0 0 24 24" fill="currentColor"><path d="M20.3 4.4a20 20 0 0 0-5-1.5l-.7 1.4a18 18 0 0 0-5.2 0l-.7-1.4a20 20 0 0 0-5 1.5C.7 8.9-.2 13.3.2 17.7a20 20 0 0 0 6.1 3.1l1.3-2.1-2-1 .5-.4a14 14 0 0 0 11.8 0l.5.4-2 1 1.3 2.1a20 20 0 0 0 6.1-3.1c.4-5.1-.9-9.4-3.5-13.3ZM8 15.1c-1.2 0-2.1-1.1-2.1-2.4s.9-2.4 2.1-2.4 2.1 1.1 2.1 2.4-.9 2.4-2.1 2.4Zm8 0c-1.2 0-2.1-1.1-2.1-2.4s.9-2.4 2.1-2.4 2.1 1.1 2.1 2.4-.9 2.4-2.1 2.4Z"/></svg>
          <Msg k="signin.continue" />
        </a>
        <p className="mt-5 text-xs leading-5 text-white/50"><Msg k="signin.agree" /> <Link className="text-brand-200" href="/terms"><Msg k="signin.terms" /></Link> <Msg k="signin.and" /> <Link className="text-brand-200" href="/privacy"><Msg k="signin.privacy" /></Link>.</p>
      </div>
      <Link href="/" className="mt-7 inline-flex items-center gap-2 text-sm text-white/60 hover:text-white"><ArrowLeft size={16} /><Msg k="signin.home" /></Link>
    </div>
  </section>
}
