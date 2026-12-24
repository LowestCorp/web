"use client"

import Link from "next/link"
import { Check } from "lucide-react"
import { useSite } from "@/components/site/settings"
import { useMessages } from "@/components/site/locale"
import { donatorMessages } from "@/lib/i18n/areas/donator"

export default function DonatorPage() {
  const site = useSite()
  const t = useMessages(donatorMessages)
  const link = "text-brand-200 underline-offset-2 hover:underline"

  return (
    <div className="mx-auto max-w-[640px] px-5 pb-10 pt-14">
      <h1 className="font-display text-[34px] font-semibold tracking-tight">{t("donator.title")}</h1>
      <p className="mt-2 text-[14.5px] leading-relaxed text-white/60">{t("donator.intro")}</p>

      <div className="mt-8 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-6">
        <p className="font-display text-[40px] font-semibold leading-none">{t("donator.price")}</p>
        <p className="mt-2 text-[13.5px] text-white/50">{t("donator.once")}</p>
        <ul className="mt-6 space-y-3">
          {(["donator.perk.0", "donator.perk.1", "donator.perk.2"] as const).map(key => (
            <li key={key} className="flex gap-3 text-[14.5px] text-white/80">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-200" />
              {t(key)}
            </li>
          ))}
        </ul>
        <a href={site.links.support} target="_blank" rel="noreferrer" className="mt-7 block rounded-xl bg-white px-4 py-2.5 text-center text-[14px] font-medium text-black transition hover:bg-white/90">
          {t("donator.get")}
        </a>
      </div>

      {(["how", "refund"] as const).map(id => (
        <section key={id} className="mt-10">
          <h2 className="text-[19px] font-semibold">{t(`donator.${id}.title`)}</h2>
          <p className="mt-3 text-[14.5px] leading-relaxed text-white/70">{t(`donator.${id}.body`)}</p>
        </section>
      ))}

      <section className="mt-10">
        <h2 className="text-[19px] font-semibold">{t("donator.legal.title")}</h2>
        <p className="mt-3 flex gap-5 text-[14.5px]">
          <Link href="/terms" className={link}>{t("donator.legal.terms")}</Link>
          <Link href="/privacy" className={link}>{t("donator.legal.privacy")}</Link>
        </p>
      </section>
    </div>
  )
}
