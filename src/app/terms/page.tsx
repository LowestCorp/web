"use client"

import { LegalPage } from "@/components/legal/legal-page"
import { useSite } from "@/components/site/settings"
import { useMessages } from "@/components/site/locale"
import { termsMessages } from "@/lib/i18n/areas/terms"
import { rich } from "@/lib/i18n/areas/rich"

export default function TermsPage() {
  const site = useSite()
  const t = useMessages(termsMessages)
  const support = (
    <a href={site.links.support} target="_blank" rel="noreferrer" className="text-brand-200 underline-offset-2 hover:underline">
      {t("terms.supportServer")}
    </a>
  )
  return (
    <LegalPage
      title={t("terms.title")}
      effective={t("terms.date")}
      current="/terms"
      sections={[
        {
          title: t("terms.accept.title"),
          body: [
            t("terms.accept.body"),
          ],
        },
        {
          title: t("terms.disclaimer.title"),
          body: [
            t("terms.disclaimer.body"),
          ],
        },
        {
          title: t("terms.web.title"),
          body: [t("terms.web.body")],
          bullets: [
            t("terms.web.0"),
            t("terms.web.1"),
            t("terms.web.2"),
            t("terms.web.3"),
            t("terms.web.4"),
          ],
        },
        {
          title: t("terms.bot.title"),
          body: [t("terms.bot.body")],
          bullets: [
            t("terms.bot.0"),
            t("terms.bot.1"),
            t("terms.bot.2"),
            t("terms.bot.3"),
            t("terms.bot.4"),
            t("terms.bot.5"),
          ],
        },
        {
          title: t("terms.termination.title"),
          body: [
            t("terms.termination.body"),
          ],
        },
        {
          title: t("terms.indemnity.title"),
          body: [
            t("terms.indemnity.body"),
          ],
        },
        {
          title: t("terms.changes.title"),
          body: [
            t("terms.changes.body"),
          ],
        },
        {
          title: t("terms.contact.title"),
          body: [rich(t("terms.contact.body"), { support })],
        },
      ]}
    />
  )
}
