import { AdminPanel } from "@/components/admin/admin-panel"
import { isAdmin } from "@/lib/admin/auth"
import { listOutages } from "@/app/admin/actions"

export const dynamic = "force-dynamic"

export default async function AdminPage() {
  const authed = await isAdmin()
  const items = authed ? await listOutages().catch(() => []) : []
  return <AdminPanel authed={authed} initialItems={items} />
}
