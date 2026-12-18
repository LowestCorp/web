import { AdminPanel } from "@/components/admin/admin-panel"
import { isAdmin } from "@/lib/admin/auth"
import { adminSetupIssue } from "@/lib/admin/bot"
import { listOutages } from "@/app/admin/actions"

export const dynamic = "force-dynamic"

export default async function AdminPage() {
  const issue = adminSetupIssue()
  if (issue) return <section className="mx-auto max-w-md px-5 py-24">
    <h1 className="font-display text-3xl font-semibold">Admin</h1>
    <p role="alert" className="mt-4 text-sm leading-6 text-amber-200">{issue}</p>
    <p className="mt-3 text-sm text-white/60">Access requires a website password. Keep the bot API key on the server.</p>
  </section>
  const authed = await isAdmin()
  const items = authed ? await listOutages().catch(() => []) : []
  return <AdminPanel authed={authed} initialItems={items} />
}
