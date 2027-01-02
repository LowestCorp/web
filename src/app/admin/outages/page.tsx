import { AdminPanel } from "@/components/admin/admin-panel"
import { card, heading } from "@/components/dashboard/styles"
import { isAdmin } from "@/lib/admin/auth"
import { adminSetupIssue } from "@/lib/admin/bot"
import { listOutages } from "@/app/admin/actions"

export const dynamic = "force-dynamic"

export default async function AdminPage() {
  const issue = adminSetupIssue()
  if (issue) return <section className="mx-auto max-w-md px-5 py-16">
    <div className={`${card} ap-in`}>
    <h1 className={heading}>Admin</h1>
    <p role="alert" className="mt-4 text-sm leading-6 text-amber-200">{issue}</p>
    <p className="mt-3 text-sm text-white/60">Access requires a website password. Keep the bot API key on the server.</p>
    </div>
  </section>
  const authed = await isAdmin()
  const items = authed ? await listOutages().catch(() => []) : []
  return <AdminPanel authed={authed} initialItems={items} />
}
