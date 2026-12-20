import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { getSession } from "@/lib/dashboard/session"
import { botFetch, BotResponseError } from "@/lib/admin/bot"
import { AccountBar } from "@/components/dashboard/account"
import { SettingsPanel, type Settings } from "@/components/dashboard/settings-panel"

export const metadata = { title: "Server dashboard · lowest" }

export default async function ServerDashboard({ params }: { params: Promise<{ guildId: string }> }) {
  const { guildId } = await params
  if (!/^\d{17,20}$/.test(guildId)) notFound()
  const session = await getSession()
  if (!session) redirect("/dashboard")
  const guild = session.guilds.find(g => g.id === guildId)
  if (!guild) notFound()
  let message = "The dashboard couldn’t reach the bot securely. Please contact lowest support."
  const settings = await botFetch<Settings>(`/dashboard/${guildId}`, {
    headers: { "X-Discord-User-Id": session.user.id },
  }).catch(error => {
    if (error instanceof BotResponseError) {
      if (error.status === 403) message = "You need Manage Server or Administrator permission to change settings."
      if (error.status === 404) message = "Server unavailable. Check that lowest is installed and the bot is up to date."
      if (error.status === 401) message = "The bot rejected dashboard authentication. Please contact lowest support."
      if (error.status === 429) message = "Too many requests. Try again in a minute."
    }
    return null
  })
  return <div className="mx-auto max-w-6xl px-5 pb-20">
    <AccountBar user={session.user} />
    <Link href="/dashboard" prefetch={false} className="my-7 inline-flex items-center gap-2 text-sm text-white/60 hover:text-white"><ArrowLeft size={16} />All servers</Link>
    {settings?.id === guildId ? <SettingsPanel guild={guild} settings={settings} /> :
      <section className="rounded-2xl border border-white/10 bg-white/[.025] p-8">
        <h1 className="break-words font-display text-2xl font-semibold">{guild.name}</h1>
        <p className="my-4 text-white/60">{message}</p>
        <a className="text-brand-200 underline" href={`/dashboard/${guildId}`}>Try again</a>
      </section>}
  </div>
}
