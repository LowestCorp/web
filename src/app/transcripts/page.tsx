import { headers } from "next/headers"
import { botFetch } from "@/lib/admin/bot"
import { getSession } from "@/lib/dashboard/session"
import { TranscriptsView, type TranscriptServer } from "@/components/transcripts/view"

export const metadata = { title: { absolute: "Transcripts | lowest" }, robots: { index: false } }

export default async function Transcripts({ searchParams }: { searchParams: Promise<{ server?: string; error?: string }> }) {
  const [session, params] = await Promise.all([getSession(), searchParams])
  // On transcripts.lowest.pro the page is the root of the site.
  const root = (await headers()).get("host")?.startsWith("transcripts.") ? "/" : "/transcripts"
  if (!session) return <TranscriptsView user={null} servers={[]} failed={Boolean(params.error)} />
  const servers = await botFetch<{ servers: TranscriptServer[] }>("/dashboard/transcripts", {
    method: "POST",
    body: "{}",
    headers: { "X-Discord-User-Id": session.user.id },
  }).then(r => r.servers).catch(() => null)
  return <TranscriptsView user={session.user.global_name || session.user.username} servers={servers} selected={params.server} root={root} />
}
