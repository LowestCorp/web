"use client"

import { LegalPage } from "@/components/legal/legal-page"
import { useSite } from "@/components/site/settings"

export default function TermsPage() {
  const site = useSite()
  const support = (
    <a href={site.links.support} target="_blank" rel="noreferrer" className="text-brand-200 underline-offset-2 hover:underline">
      Support Server
    </a>
  )
  return (
    <LegalPage
      title="Terms of Service"
      effective="March 7, 2025"
      current="/terms"
      sections={[
        {
          title: "Acceptance of Terms",
          body: [
            "By using our services, including inviting our bot to your Discord server or accessing our website, you agree to comply with the following terms and conditions. Please read them carefully.",
          ],
        },
        {
          title: "Disclaimer",
          body: [
            "You may not use our services to violate any applicable laws or regulations, as well as Discord's Terms of Service and Community Guidelines. If you encounter individuals or communities doing so, please contact us immediately.",
          ],
        },
        {
          title: "Website Usage",
          body: ["When accessing our website, you agree not to:"],
          bullets: [
            "Engage in malicious attempts to exploit the website.",
            "Use the website for malicious purposes.",
            "Scrape content from the website for malicious use.",
            "Frame any portion of the website.",
            "Copy our website and claim it as your own work.",
          ],
        },
        {
          title: "Bot Usage",
          body: ["When using our bot, you agree not to:"],
          bullets: [
            "Violate Discord's Terms of Service.",
            "Copy our services or features.",
            "Assist others in copying our services or features.",
            "Abuse or exploit our services.",
            "Operate a Discord server that has been terminated repeatedly.",
            "Use multiple accounts for the economic system.",
          ],
        },
        {
          title: "Termination",
          body: [
            "We reserve the right to terminate your access to our services immediately, without prior notice or liability, for any reason, including but not limited to a breach of these terms.",
          ],
        },
        {
          title: "Indemnity",
          body: [
            "You agree to indemnify us against all liabilities, costs, expenses, damages, and losses arising out of or in connection with your use of the service or a breach of these terms.",
          ],
        },
        {
          title: "Changes to the Terms of Service",
          body: [
            "We may update these terms at any time without notice. Continuing to use our services after any changes indicates your agreement to the updated terms. Violations could result in a permanent ban from all of our services.",
          ],
        },
        {
          title: "Contact Us",
          body: [<>If you have any questions or concerns regarding these Terms of Service, please contact us in our {support}.</>],
        },
      ]}
    />
  )
}
