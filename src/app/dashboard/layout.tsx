import type { ReactNode } from "react"
import { getSession } from "@/lib/dashboard/session"
import { hasEarlyAccess } from "@/lib/dashboard/access"
import { Locked } from "@/components/dashboard/account"

export const metadata = { title: { absolute: "Dashboard | lowest" } }

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const session = await getSession()
  if (session && !(await hasEarlyAccess(session.user.id))) return <Locked user={session.user} />
  return children
}
