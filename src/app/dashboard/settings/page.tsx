import { AccountPage, Preferences } from "@/components/dashboard/account-page"

export default async function Settings({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  return <AccountPage title="Settings">
    <Preferences />
    {(await searchParams).saved === "1" && <p role="status" className="text-emerald-300">Preferences saved.</p>}
  </AccountPage>
}
