import Link from "next/link"
import Image from "next/image"
import { ArrowLeft, LogOut } from "lucide-react"
import { Logo } from "@/components/site/settings"

export type Identity = { id: string; username: string; avatar: string | null }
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
    <Link href="/" className="flex items-center gap-2 font-display text-xl font-semibold"><Logo size={32} />lowest</Link>
    <div className="flex min-w-0 items-center gap-3 text-sm">
      {user.avatar && <Image alt="" width={30} height={30} className="rounded-full" src={`https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=64`} />}
      <span className="truncate">{user.username}</span>
      <form action="/auth/logout" method="post">
        <button className="flex items-center gap-2 rounded-xl p-2 text-white/60 hover:bg-white/5 hover:text-white" aria-label="Sign out"><LogOut size={16} /><span className="hidden sm:inline">Sign out</span></button>
      </form>
    </div>
  </header>
}

export function SignIn({ error }: { error?: string }) {
  return <section className="grid min-h-[100svh] place-items-center px-5 py-12 text-center">
    <div className="w-full max-w-[420px]">
      <div className="rounded-[28px] border border-brand-200/10 bg-gradient-to-b from-[#191327] to-[#0d0a14] px-6 py-10 shadow-2xl sm:px-10">
        <Logo size={78} className="mx-auto mb-6 drop-shadow-[0_0_26px_#9577dc66]" />
        <h1 className="font-display text-3xl font-bold tracking-tight">Welcome back</h1>
        <p className="mb-7 mt-3 text-sm leading-6 text-white/60">Sign in with Discord to choose a server and manage lowest.</p>
        {error && <p role="alert" className="mb-4 rounded-xl bg-amber-300/10 p-3 text-sm text-amber-100">
          {error === "unavailable" || error === "config" ? "Discord sign-in is not configured yet." : "Couldn’t sign in. Please try again."}
        </p>}
        <a href="/auth/discord" className="flex items-center justify-center gap-2.5 rounded-xl bg-brand-500 py-3.5 text-sm font-semibold shadow-lg shadow-brand-500/20 transition hover:bg-brand-600">
          <svg aria-hidden="true" width="21" viewBox="0 0 24 24" fill="currentColor"><path d="M20.3 4.4a20 20 0 0 0-5-1.5l-.7 1.4a18 18 0 0 0-5.2 0l-.7-1.4a20 20 0 0 0-5 1.5C.7 8.9-.2 13.3.2 17.7a20 20 0 0 0 6.1 3.1l1.3-2.1-2-1 .5-.4a14 14 0 0 0 11.8 0l.5.4-2 1 1.3 2.1a20 20 0 0 0 6.1-3.1c.4-5.1-.9-9.4-3.5-13.3ZM8 15.1c-1.2 0-2.1-1.1-2.1-2.4s.9-2.4 2.1-2.4 2.1 1.1 2.1 2.4-.9 2.4-2.1 2.4Zm8 0c-1.2 0-2.1-1.1-2.1-2.4s.9-2.4 2.1-2.4 2.1 1.1 2.1 2.4-.9 2.4-2.1 2.4Z"/></svg>
          Continue with Discord
        </a>
        <p className="mt-5 text-xs leading-5 text-white/50">By continuing you agree to our <Link className="text-brand-200" href="/terms">Terms</Link> and <Link className="text-brand-200" href="/privacy">Privacy Policy</Link>.</p>
      </div>
      <Link href="/" className="mt-7 inline-flex items-center gap-2 text-sm text-white/60 hover:text-white"><ArrowLeft size={16} />Back to home</Link>
    </div>
  </section>
}
