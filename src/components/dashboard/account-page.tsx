import Link from "next/link"
import { redirect } from "next/navigation"
import { cookies } from "next/headers"
import { getSession } from "@/lib/dashboard/session"
import { AccountBar } from "./account"
import { Msg } from "./msg"
import { btnPrimary, card, field } from "@/components/dashboard/styles"

export async function AccountPage({ title, children }: { title: React.ReactNode; children: React.ReactNode }) {
  const session = await getSession()
  if (!session) redirect("/dashboard")
  return <div className="mx-auto max-w-[1180px] px-5 pb-20">
    <AccountBar user={session.user} />
    <div className="mx-auto mt-10 max-w-2xl">
      <Link href="/dashboard" className="text-sm text-brand-200 hover:underline">← <Msg k="menu.servers" /></Link>
      <h1 className="ui-title my-6 font-display text-4xl font-semibold tracking-tight">{title}</h1>
      <section className={`${card} ap-in space-y-5 text-sm leading-6 text-white/70 [&_a]:inline-flex [&_a]:min-h-9 [&_a]:items-center [&_a]:rounded-full [&_a]:bg-gradient-to-b [&_a]:from-white [&_a]:to-[#ded4fa] [&_a]:px-4 [&_a]:font-semibold [&_a]:text-[#140e24] [&_code]:text-brand-200`}>
        {children}
      </section>
    </div>
  </div>
}

export async function Preferences() {
  const range = (await cookies()).get("lowest-range")?.value
  async function save(form: FormData) {
    "use server"
    const value = form.get("range")
    if (typeof value !== "string" || !["day", "week", "month", "year"].includes(value)) return
    ;(await cookies()).set("lowest-range", value, { path: "/", maxAge: 31536000, sameSite: "lax", httpOnly: true })
    redirect("/dashboard/settings?saved=1")
  }
  return <form action={save} className="space-y-5">
    <label className="flex flex-wrap items-center justify-between gap-4">
      <span><b className="block text-white"><Msg k="page.period" /></b><Msg k="page.periodHint" /></span>
      <select name="range" defaultValue={range ?? "week"} className={`${field} !w-auto`}>
        {(["day", "week", "month", "year"] as const).map(r => <option key={r} value={r}><Msg k={`ov.range.${r}`} /></option>)}
      </select>
    </label>
    <button className={btnPrimary}><Msg k="page.savePrefs" /></button>
  </form>
}
