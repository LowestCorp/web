import { Suspense } from "react"
import { getSession } from "@/lib/dashboard/session"
import { installedServers } from "@/lib/dashboard/installed"
import { AccountBar, SignIn } from "@/components/dashboard/account"
import { ServerGrid } from "@/components/dashboard/server-grid"
import { Msg } from "@/components/dashboard/msg"

export const metadata = { title: { absolute: "Dashboard | lowest" } }

export default async function Servers({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const session = await getSession()
  if (!session) return <SignIn error={(await searchParams).error} />
  return <div className="mx-auto max-w-[1180px] px-5 pb-20">
    <AccountBar user={session.user} />
    <div className="mb-8 mt-10 sm:mt-14">
      <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl"><Msg k="servers.title" /></h1>
      <p className="mt-2 text-sm text-white/55"><Msg k="servers.lead" /></p>
    </div>
    <Suspense fallback={<ServerGrid guilds={session.guilds} installed={null} pending />}>
      <Grid guilds={session.guilds} />
    </Suspense>
  </div>
}

/** La lista llega al instante; solo el estado "lowest instalado" espera al bot. */
async function Grid({ guilds }: { guilds: { id: string; name: string; icon: string | null; role: "Owner" | "Manager" }[] }) {
  const installed = await installedServers(guilds.map(g => g.id)).catch(() => null)
  return <ServerGrid guilds={guilds} installed={installed} />
}
