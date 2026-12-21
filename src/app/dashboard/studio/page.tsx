import Link from "next/link"
import { AccountPage } from "@/components/dashboard/account-page"

export default function Studio() {
  return <AccountPage title="Studio">
    <p>Design and preview Discord embeds for your announcements and welcome messages.</p>
    <Link href="/builder">Open embed builder</Link>
  </AccountPage>
}
