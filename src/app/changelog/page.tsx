"use client"

import { usePoll, type Announcement } from "@/lib/site/live"
import { safeLink } from "@/lib/site/banner"
import { site } from "@/lib/site/config"
import { useLocale, useMessages } from "@/components/site/locale"
import { changelogMessages } from "@/lib/i18n/areas/changelog"

export default function Changelog() {
  const { data, error } = usePoll<Announcement[]>("/changelog", 60000)
  const m = useMessages(changelogMessages)
  const locale = useLocale()
  return <section className="mx-auto max-w-3xl px-5 py-16">
    <h1 className="font-display text-5xl font-semibold">{m("changelog.title")}</h1>
    <a href={`${site.docs}/overview/changelog`} target="_blank" rel="noopener noreferrer" className="my-6 inline-block text-brand-200 hover:underline">{m("changelog.archive")}</a>
    <p role="status">{error ? m("changelog.error") : !data ? m("changelog.loading") : !data.length ? m("changelog.empty") : ""}</p>
    {data?.map(item => <article key={item.id} className="border-t border-white/10 py-8">
      <time className="text-sm text-brand-200" dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleDateString(locale, {dateStyle:"long"})}</time>
      <h2 className="my-3 break-words font-display text-2xl">{item.title}</h2>
      <p className="whitespace-pre-wrap break-words leading-7 text-white/70">{item.description}</p>
      {safeLink(item.link) && <a href={safeLink(item.link)!} className="mt-4 inline-block text-brand-200">{m("changelog.details")}</a>}
    </article>)}
  </section>
}
