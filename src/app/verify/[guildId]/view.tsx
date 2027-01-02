"use client"

import { Shield, ShieldAlert, ShieldCheck } from "lucide-react"
import { Medallion, SpotCard, pill } from "@/components/kit"
import { DiscordIcon } from "@/components/site/discord-icon"
import { useMessages } from "@/components/site/locale"
import type { VerifyInfo } from "@/lib/dashboard/verify"
import { format } from "@/lib/i18n"
import { verifyMessages, type VerifyKey } from "@/lib/i18n/areas/verify"

const ACCOUNTS: Record<string, string> = {
  steam: "Steam", riotgames: "Riot Games", leagueoflegends: "League of Legends", xbox: "Xbox",
  playstation: "PlayStation", battlenet: "Battle.net", epicgames: "Epic Games", roblox: "Roblox",
}
const RETRY = ["outside", "screening", "linked", "wait", "broken", "error"]

export function VerifyView({ guildId, info, status }: { guildId: string; info: VerifyInfo | null; status?: string }) {
  const t = useMessages(verifyMessages)
  const key = `verify.status.${status}` as VerifyKey
  const known = Boolean(status && key in verifyMessages.en)
  const signIn = info?.enabled && (!known || RETRY.includes(status!))

  const Icon = status === "ok" ? ShieldCheck : status === "denied" || status === "error" || status === "broken" ? ShieldAlert : Shield

  return (
    <div className="mx-auto max-w-[520px] px-5 pb-20 pt-12 md:pt-20">
      <SpotCard className="ui-rise flex flex-col items-center px-7 py-11 text-center">
        <div className="relative">
          {info?.icon ? (
            <>
              <img src={info.icon} alt="" width={80} height={80} className="rounded-3xl ring-1 ring-white/15" />
              <span className="absolute -bottom-2 -right-2 grid h-9 w-9 place-items-center rounded-full bg-[#1b1430] text-brand-100 ring-2 ring-[#0e0c14]">
                <Icon className="h-4 w-4" />
              </span>
            </>
          ) : (
            <Medallion><Icon className="h-7 w-7" /></Medallion>
          )}
        </div>
        <h1 className="ui-title mt-6 font-display text-[30px] font-semibold tracking-tight">{t("verify.title")}</h1>
        <p role="status" className="mt-3 text-[14.5px] leading-relaxed text-white/70">
          {known ? t(key) : !info ? t("verify.missing") : !info.enabled ? t("verify.off") : format(t("verify.intro"), { server: info.name })}
        </p>
        {signIn && info.method === "linked" && (
          <p className="mt-3 text-[13.5px] text-white/55">{format(t("verify.linked"), { accounts: info.linked.map(a => ACCOUNTS[a] ?? a).join(", ") })}</p>
        )}
        {signIn && info.alts && <p className="mt-3 text-[13.5px] text-white/55">{format(t("verify.alts"), { days: info.retentionDays })}</p>}
        {signIn && (
          <a href={`/auth/discord/verify?guild=${guildId}`} className={pill("primary", "md", "mt-8")}>
            <DiscordIcon className="h-4 w-4" /> {t(known ? "verify.again" : "verify.button")}
          </a>
        )}
        <p className="mt-8 text-[12.5px] text-white/40"><a href="/privacy" className="underline-offset-2 hover:underline">{t("verify.privacy")}</a></p>
      </SpotCard>
    </div>
  )
}
