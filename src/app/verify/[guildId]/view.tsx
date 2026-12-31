"use client"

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

  return (
    <div className="mx-auto max-w-[640px] px-5 pb-10 pt-14 text-center">
      {info?.icon && <img src={info.icon} alt="" width={72} height={72} className="mx-auto mb-5 rounded-2xl" />}
      <h1 className="font-display text-[34px] font-semibold tracking-tight">{t("verify.title")}</h1>
      <p role="status" className="mt-3 text-[14.5px] leading-relaxed text-white/70">
        {known ? t(key) : !info ? t("verify.missing") : !info.enabled ? t("verify.off") : format(t("verify.intro"), { server: info.name })}
      </p>
      {signIn && info.method === "linked" && (
        <p className="mt-3 text-[13.5px] text-white/55">{format(t("verify.linked"), { accounts: info.linked.map(a => ACCOUNTS[a] ?? a).join(", ") })}</p>
      )}
      {signIn && info.alts && <p className="mt-3 text-[13.5px] text-white/55">{format(t("verify.alts"), { days: info.retentionDays })}</p>}
      {signIn && (
        <a href={`/auth/discord/verify?guild=${guildId}`} className="mt-7 inline-block rounded-xl bg-white px-6 py-2.5 text-[14px] font-medium text-black transition hover:bg-white/90">
          {t(known ? "verify.again" : "verify.button")}
        </a>
      )}
      <p className="mt-8 text-[12.5px] text-white/40"><a href="/privacy" className="underline-offset-2 hover:underline">{t("verify.privacy")}</a></p>
    </div>
  )
}
