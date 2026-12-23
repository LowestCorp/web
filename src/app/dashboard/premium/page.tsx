import { AccountPage } from "@/components/dashboard/account-page"
import { Msg } from "@/components/dashboard/msg"

export default function Premium() {
  return <AccountPage title={<Msg k="page.premium" />}><p className="text-lg text-brand-200"><Msg k="page.soon" /></p></AccountPage>
}
