"use client"

import Link from "next/link"
import { Shield, SlidersHorizontal, Wrench } from "lucide-react"
import { BentoCard, PageHeader, PillButton } from "@/components/kit"
import { DiscordIcon } from "@/components/site/discord-icon"
import { Logo, useSite } from "@/components/site/settings"
import { useMessages, useT } from "@/components/site/locale"
import { inviteMessages } from "@/lib/i18n/areas/invite"

const CARDS = [
  { id: "moderation", Icon: Shield },
  { id: "utility", Icon: Wrench },
  { id: "custom", Icon: SlidersHorizontal },
] as const

export default function InvitePage() {
  const site = useSite()
  const t = useT()
  const m = useMessages(inviteMessages)

  return (
    <div className="pb-16">
      <PageHeader center title={m("invite.title", { name: site.name })} className="pt-14">
        <div className="ui-rise mt-8 flex flex-col items-center gap-5 text-center" style={{ "--delay": "0.08s" } as React.CSSProperties}>
          <span className="ui-hairline grid h-24 w-24 place-items-center rounded-full bg-gradient-to-b from-brand-400/25 to-brand-900/40 shadow-[0_0_60px_-10px_rgba(155,127,224,0.7)]">
            <Logo size={56} />
          </span>
          <PillButton href={site.links.invite} className="w-full max-w-[280px]">
            <DiscordIcon className="h-4 w-4" /> {m("invite.add")}
          </PillButton>
          <p className="text-[13px] text-white/50">
            {m("invite.agree", { name: site.name })}{" "}
            <Link href="/terms" className="text-brand-200 underline-offset-2 hover:underline">
              {t("footer.terms")}
            </Link>
          </p>
        </div>
      </PageHeader>

      <div className="mx-auto grid max-w-[1000px] gap-5 px-5 md:grid-cols-3">
        {CARDS.map(({ id, Icon }, i) => (
          <BentoCard key={id} delay={i * 0.08} cardClassName="p-7">
            <span className="ui-hairline grid h-11 w-11 place-items-center rounded-xl bg-brand-500/15 text-brand-200">
              <Icon className="h-5 w-5" />
            </span>
            <h2 className="mt-5 font-display text-[19px] font-semibold tracking-tight text-brand-200">{m(`invite.${id}.title`)}</h2>
            <p className="mt-2 text-[14px] leading-[1.75] text-white/60">{m(`invite.${id}.text`)}</p>
          </BentoCard>
        ))}
      </div>
    </div>
  )
}
