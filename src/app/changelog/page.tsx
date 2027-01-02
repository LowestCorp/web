"use client"

import { ArrowUpRight, ScrollText } from "lucide-react"
import { PageHeader, Reveal, pill } from "@/components/kit"
import { usePoll, type Announcement } from "@/lib/site/live"
import { safeLink } from "@/lib/site/banner"
import { site } from "@/lib/site/config"
import { useLocale, useMessages } from "@/components/site/locale"
import { changelogMessages } from "@/lib/i18n/areas/changelog"

const KINDS = ["update", "announcement", "incident", "maintenance"]

export default function Changelog() {
  const { data, error } = usePoll<Announcement[]>("/changelog", 60000)
  const m = useMessages(changelogMessages)
  const locale = useLocale()
  const status = error ? m("changelog.error") : !data ? m("changelog.loading") : !data.length ? m("changelog.empty") : ""

  return (
    <div className="pb-16">
      <PageHeader
        icon={<ScrollText className="h-5 w-5" />}
        title={m("changelog.title")}
        aside={
          <div className="flex lg:justify-end">
            <a href={`${site.docs}/overview/changelog`} target="_blank" rel="noopener noreferrer" className={pill("glass")}>
              {m("changelog.archive").replace(/\s*[→↗]\s*$/, "")} <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        }
      />

      <div className="mx-auto max-w-[900px] px-5">
        <p role="status" className={status ? "ui-hairline rounded-2xl bg-white/[0.02] px-5 py-8 text-center text-[14px] text-white/55" : "sr-only"}>{status}</p>
        <ol>
          {data?.map(item => {
            const link = safeLink(item.link)
            return (
              <li key={item.id} className="group relative grid gap-3 pb-8 pl-8 md:grid-cols-[150px_minmax(0,1fr)] md:gap-10 md:pl-0">
                {/* Timeline rail and node */}
                <span aria-hidden className="absolute bottom-0 left-[5px] top-2 w-px bg-gradient-to-b from-brand-400/40 to-white/[0.07] group-last:hidden md:left-[170px]" />
                <span aria-hidden className="absolute left-0 top-2 h-[11px] w-[11px] rounded-full border-2 border-brand-300 bg-[#07060b] shadow-[0_0_14px_rgba(155,127,224,0.8)] md:left-[165px]" />
                <div className="ui-under-header md:sticky md:top-24 md:self-start md:text-right">
                  <time className="block text-[13px] font-medium text-white/70" dateTime={item.createdAt}>
                    {new Date(item.createdAt).toLocaleDateString(locale, { dateStyle: "medium" })}
                  </time>
                </div>
                <Reveal className="min-w-0 md:pl-2">
                  <article className="ui-hairline rounded-[28px] bg-gradient-to-b from-white/[0.045] to-white/[0.012] p-6 md:p-7">
                    {KINDS.includes(item.kind) && (
                      <span className="inline-block rounded-full bg-brand-500/20 px-2.5 py-1 text-[11.5px] font-semibold text-brand-100">
                        {m(`changelog.kind.${item.kind}`)}
                      </span>
                    )}
                    <h2 className="ui-title mt-3 break-words font-display text-[22px] font-semibold tracking-tight">{item.title}</h2>
                    <p className="mt-2 whitespace-pre-wrap break-words text-[14.5px] leading-7 text-white/65">{item.description}</p>
                    {link && (
                      <a href={link} className="mt-4 inline-block text-[14px] font-medium text-brand-200 underline-offset-2 hover:underline">
                        {m("changelog.details")}
                      </a>
                    )}
                  </article>
                </Reveal>
              </li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}
