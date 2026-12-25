"use client"

import { Button } from "@/components/ui/button"
import { Check } from "lucide-react"
import Link from "next/link"
import { useSite } from "@/components/site/settings"
import { PageTransition } from "@/components/site/page-transition"
import { motion } from "framer-motion"
import { useMessages, useT } from "@/components/site/locale"
import { inviteMessages } from "@/lib/i18n/areas/invite"

export default function InvitePage() {
  const site = useSite()
  const t = useT()
  const m = useMessages(inviteMessages)

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.3,
      },
    },
  }

  const item = {
    hidden: { opacity: 0, x: -20 },
    show: { opacity: 1, x: 0 },
  }

  return (
    <PageTransition>
      <div className="min-h-[70vh] flex flex-col">

        <div className="flex-1 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-secondary/10 rounded-lg p-4 md:p-6 text-center">
            <motion.h1
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-xl md:text-2xl font-bold mb-4 md:mb-6"
            >
              {m("invite.title", { name: site.name })}
            </motion.h1>

            <motion.div
              variants={container}
              initial="hidden"
              animate="show"
              className="space-y-3 md:space-y-4 mb-6 md:mb-8 text-left"
            >
              <motion.div
                variants={item}
                className="flex items-start gap-3"
              >
                <div className="mt-1 bg-primary/20 rounded-full p-1">
                  <Check className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium text-sm md:text-base">
                    {m("invite.moderation.title")}
                  </h3>
                  <p className="text-xs md:text-sm text-white/70">
                    {m("invite.moderation.text")}
                  </p>
                </div>
              </motion.div>

              <motion.div
                variants={item}
                className="flex items-start gap-3"
              >
                <div className="mt-1 bg-primary/20 rounded-full p-1">
                  <Check className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium text-sm md:text-base">
                    {m("invite.utility.title")}
                  </h3>
                  <p className="text-xs md:text-sm text-white/70">
                    {m("invite.utility.text")}
                  </p>
                </div>
              </motion.div>

              <motion.div
                variants={item}
                className="flex items-start gap-3"
              >
                <div className="mt-1 bg-primary/20 rounded-full p-1">
                  <Check className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium text-sm md:text-base">
                    {m("invite.custom.title")}
                  </h3>
                  <p className="text-xs md:text-sm text-white/70">
                    {m("invite.custom.text")}
                  </p>
                </div>
              </motion.div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6, duration: 0.3 }}
            >
              <Button
                asChild
                className="w-full bg-[#5865F2] hover:bg-[#4752c4] text-white"
              >
                <a
                  href={site.links.invite}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {m("invite.add")}
                </a>
              </Button>

              <p className="mt-4 text-xs md:text-sm text-white/60">
                {m("invite.agree", { name: site.name })}{" "}
                <Link
                  href="/terms"
                  className="text-primary hover:underline"
                >
                  {t("footer.terms")}
                </Link>
              </p>
            </motion.div>
          </div>
        </div>
      </div>
    </PageTransition>
  )
}
