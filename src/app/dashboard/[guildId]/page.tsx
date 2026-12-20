import { notFound, redirect } from "next/navigation"
import { getSession } from "@/lib/dashboard/session"
import { botFetch, BotResponseError } from "@/lib/admin/bot"
import { installedServers } from "@/lib/dashboard/installed"
import { DashboardShell } from "@/components/dashboard/shell"
import type { Settings } from "@/components/dashboard/settings-panel"

export const metadata = { title: "Server dashboard · lowest" }

export default async function ServerDashboard({ params }: { params: Promise<{ guildId: string }> }) {
  const { guildId } = await params
  if (!/^\d{17,20}$/.test(guildId)) notFound()
  const session = await getSession()
  if (!session) redirect("/dashboard")
  const guild = session.guilds.find(g => g.id === guildId)
  if (!guild) notFound()

  let message = "The dashboard couldn't reach the bot securely. Please contact lowest support."
  const [settings, installed] = await Promise.all([
    botFetch<Settings>(`/dashboard/${guildId}`, {
      headers: { "X-Discord-User-Id": session.user.id },
    }).catch(error => {
      if (error instanceof BotResponseError) {
        if (error.status === 403) message = "You need Manage Server or Administrator permission to change settings."
        if (error.status === 404) message = "Server unavailable. Check that lowest is installed and the bot is up to date."
        if (error.status === 401) message = "The bot rejected dashboard authentication. Please contact lowest support."
        if (error.status === 429) message = "Too many requests. Try again in a minute."
      }
      return null
    }),
    installedServers(session.guilds.map(g => g.id)).catch(() => [guildId]),
  ])

  // Selector de servidor: solo los que gestionas y donde está lowest.
  const guilds = session.guilds.filter(g => installed.includes(g.id) || g.id === guildId)

  return (
    <DashboardShell
      guild={guild}
      guilds={guilds}
      user={session.user}
      settings={settings?.id === guildId ? settings : null}
      error={message}
    />
  )
}
