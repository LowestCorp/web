"use client"

import Link from "next/link"
import { Check, Gem } from "lucide-react"
import { BentoCard, PageHeader, PillButton } from "@/components/kit"
import { useSite } from "@/components/site/settings"
import { useMessages } from "@/components/site/locale"
import { donatorMessages } from "@/lib/i18n/areas/donator"

export default function DonatorPage() {
  const site = useSite()
  const t = useMessages(donatorMessages)
  const link = "text-brand-200 underline-offset-2 hover:underline"

  return (
    <div className="pb-16">
      <PageHeader center icon={<Gem className="h-5 w-5" />} title={t("donator.title")} lead={t("donator.intro")} />

      <div className="mx-auto grid max-w-[900px] gap-5 px-5 md:grid-cols-[1.15fr_1fr]">
        <BentoCard cardClassName="flex flex-col p-7 md:p-9">
          <p className="ui-accent w-fit font-display text-[64px] font-semibold leading-none tracking-tight">{t("donator.price")}</p>
          <p className="mt-2 text-[13.5px] text-white/50">{t("donator.once")}</p>
          <ul className="mb-8 mt-7 space-y-3.5">
            {(["donator.perk.0", "donator.perk.1", "donator.perk.2"] as const).map(key => (
              <li key={key} className="flex gap-3 text-[14.5px] text-white/80">
                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-500/25 text-brand-100">
                  <Check className="h-3 w-3" />
                </span>
                {t(key)}
              </li>
            ))}
          </ul>
          <PillButton href={site.links.support} className="mt-auto">{t("donator.get")}</PillButton>
        </BentoCard>

        <BentoCard delay={0.08} cardClassName="flex flex-col p-7 md:p-9">
          <h2 className="font-display text-[21px] font-semibold tracking-tight text-brand-200">{t("donator.how.title")}</h2>
          <p className="mt-3 text-[14.5px] leading-[1.8] text-white/65">{t("donator.how.body")}</p>
          <div className="mt-auto pt-8">
            <h2 className="text-[14px] font-semibold">{t("donator.legal.title")}</h2>
            <p className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-[14px]">
              <Link href="/terms" className={link}>{t("donator.legal.terms")}</Link>
              <Link href="/privacy" className={link}>{t("donator.legal.privacy")}</Link>
            </p>
          </div>
        </BentoCard>
      </div>
    </div>
  )
}
