import Link from "next/link"
import { AccountPage } from "@/components/dashboard/account-page"
import { Msg } from "@/components/dashboard/msg"

export default function WhiteLabel() {
  return <AccountPage title={<Msg k="page.whiteLabel" />}>
    <p><Msg k="page.wlProfileA" /> <code>/customize</code> <Msg k="page.wlProfileB" /> <code>/config customize</code> <Msg k="page.wlProfileC" /></p>
    <p><Msg k="page.wlMusic" /></p>
    <Link href="/music-bots"><Msg k="page.wlLink" /></Link>
  </AccountPage>
}
