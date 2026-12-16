"use client"

import { LegalPage } from "@/components/legal/legal-page"
import { useSite } from "@/components/site/settings"

export default function PrivacyPage() {
  const site = useSite()
  const support = (
    <a href={site.links.support} target="_blank" rel="noreferrer" className="text-brand-200 underline-offset-2 hover:underline">
      Support Server
    </a>
  )
  const B = ({ children }: { children: React.ReactNode }) => <span className="font-medium text-white">{children}</span>
  return (
    <LegalPage
      title="Privacy Policy"
      effective="March 7, 2025"
      current="/privacy"
      sections={[
        {
          title: "Introduction",
          body: [
            "Thank you for using our bot! We are committed to protecting your privacy and ensuring that your experience with our services is safe and secure. This Privacy Policy outlines how we collect, use, and protect your information.",
          ],
        },
        {
          title: "Information We Collect",
          bullets: [
            <>
              <B>Personal Information:</B> When you interact with our bot, we may ask for personal details such as your name, email address, or any other information you provide voluntarily.
            </>,
            <>
              <B>Usage Data:</B> We collect information about your interactions with the bot, including timestamps, queries, and your preferences.
            </>,
            <>
              <B>Cookies and Tracking Technologies:</B> Our bot may use cookies to improve your experience, such as remembering your settings or preferences. You can disable cookies in your browser settings.
            </>,
          ],
        },
        {
          title: "How We Use Your Information",
          bullets: [
            "Improve the functionality and performance of the bot.",
            "Provide you with personalized responses and better services.",
            "Enhance user experience by analyzing usage patterns and preferences.",
          ],
        },
        {
          title: "Data Security",
          body: [
            "We take appropriate measures to protect your data from unauthorized access, alteration, or disclosure. However, please note that no method of electronic transmission is completely secure, and we cannot guarantee the absolute security of your information.",
          ],
        },
        {
          title: "Data Sharing",
          body: [
            "We do not sell, trade, or otherwise transfer your personal information to outside parties. This does not include trusted third parties who assist us in operating our bot, conducting our business, or servicing you, so long as those parties agree to keep this information confidential.",
          ],
        },
        {
          title: "Your Rights",
          body: ["You have the right to:"],
          bullets: [
            "Access your personal information",
            "Request correction of your personal information",
            "Request deletion of your personal information",
            "Object to processing of your personal information",
            "Request restriction of processing your personal information",
          ],
        },
        {
          title: "Contact Us",
          body: [<>If you have any questions or concerns about our Privacy Policy, please contact us in our {support}.</>],
        },
      ]}
    />
  )
}
