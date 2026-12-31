"use client"

import { LegalPage } from "@/components/legal/legal-page"
import { useSite } from "@/components/site/settings"
import { useMessages } from "@/components/site/locale"
import { privacyMessages } from "@/lib/i18n/areas/privacy"
import { rich } from "@/lib/i18n/areas/rich"

export default function PrivacyPage() {
  const site = useSite()
  const t = useMessages(privacyMessages)
  const support = (
    <a href={site.links.support} target="_blank" rel="noreferrer" className="text-brand-200 underline-offset-2 hover:underline">
      {t("privacy.supportServer")}
    </a>
  )
  const B = ({ children }: { children: React.ReactNode }) => <span className="font-medium text-white">{children}</span>
  return (
    <LegalPage
      title={t("privacy.title")}
      effective={t("privacy.date")}
      current="/privacy"
      sections={[
        {
          title: t("privacy.intro.title"),
          body: [
            t("privacy.intro.body"),
          ],
        },
        {
          title: t("privacy.collect.title"),
          bullets: [
            <>
              <B>{t("privacy.collect.personal.label")}</B> {t("privacy.collect.personal")}
            </>,
            <>
              <B>{t("privacy.collect.usage.label")}</B> {t("privacy.collect.usage")}
            </>,
            <>
              <B>{t("privacy.collect.cookies.label")}</B> {t("privacy.collect.cookies")}
            </>,
          ],
        },
        {
          title: t("privacy.history.title"),
          bullets: [
            t("privacy.history.0"),
            t("privacy.history.1"),
            t("privacy.history.2"),
            t("privacy.history.3"),
            t("privacy.history.4"),
          ],
        },
        {
          title: t("privacy.import.title"),
          body: [t("privacy.import.body")],
        },
        {
          title: t("privacy.stats.title"),
          body: [t("privacy.stats.body")],
        },
        {
          title: t("privacy.verify.title"),
          bullets: [
            t("privacy.verify.0"),
            t("privacy.verify.1"),
            t("privacy.verify.2"),
            t("privacy.verify.3"),
          ],
        },
        {
          title: t("privacy.playback.title"),
          body: [
            t("privacy.playback.body"),
          ],
        },
        {
          title: t("privacy.use.title"),
          bullets: [
            t("privacy.use.0"),
            t("privacy.use.1"),
            t("privacy.use.2"),
          ],
        },
        {
          title: t("privacy.security.title"),
          body: [
            t("privacy.security.body"),
          ],
        },
        {
          title: t("privacy.sharing.title"),
          body: [
            t("privacy.sharing.body"),
          ],
        },
        {
          title: t("privacy.rights.title"),
          body: [t("privacy.rights.body")],
          bullets: [
            t("privacy.rights.0"),
            t("privacy.rights.1"),
            t("privacy.rights.2"),
            t("privacy.rights.3"),
            t("privacy.rights.4"),
          ],
        },
        {
          title: t("privacy.contact.title"),
          body: [rich(t("privacy.contact.body"), { support })],
        },
      ]}
    />
  )
}
