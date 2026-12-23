import { AccountPage, Preferences } from "@/components/dashboard/account-page"
import { Msg } from "@/components/dashboard/msg"

export default async function Settings({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  return <AccountPage title={<Msg k="page.settings" />}>
    <Preferences />
    {(await searchParams).saved === "1" && <p role="status" className="text-emerald-300"><Msg k="page.saved" /></p>}
  </AccountPage>
}
