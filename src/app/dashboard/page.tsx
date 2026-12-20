import { getSession } from "@/lib/dashboard/session"
import { installedServers } from "@/lib/dashboard/installed"
import { AccountBar, SignIn } from "@/components/dashboard/account"
import { ServerGrid } from "@/components/dashboard/server-grid"

export const metadata = { title: "Your servers · lowest" }

export default async function Servers({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const session = await getSession()
  if (!session) return <SignIn error={(await searchParams).error} />
  const installed = await installedServers(session.guilds.map(g => g.id)).catch(() => null)
  return <div className="mx-auto max-w-6xl px-5 pb-20">
    <AccountBar user={session.user} />
    <div className="mb-9 mt-10 sm:mt-16">
      <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">Select a server</h1>
      <p className="mt-3 text-sm text-white/60">Choose a community you manage to configure lowest or add it to Discord.</p>
    </div>
    <ServerGrid guilds={session.guilds} installed={installed} />
  </div>
}
