import Link from "next/link"
import { AccountPage } from "@/components/dashboard/account-page"

export default function WhiteLabel() {
  return <AccountPage title="White Label">
    <p>Give lowest a server-specific profile. For <code>/customize</code> options, open <code>/config customize</code> in Discord to change the avatar, banner or bio.</p>
    <p>Invite lowest 2, 3 and 4 to play music in separate voice channels. Assign each bot a 24/7 channel under Music.</p>
    <Link href="/music-bots">Explore music bots</Link>
  </AccountPage>
}
