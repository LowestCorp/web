import Link from "next/link"
import { AccountPage } from "@/components/dashboard/account-page"
import { Msg } from "@/components/dashboard/msg"

export default function Studio() {
  return <AccountPage title={<Msg k="page.studio" />}>
    <p><Msg k="page.studioLead" /></p>
    <Link href="/builder"><Msg k="page.studioLink" /></Link>
  </AccountPage>
}
