"use client"

import { motion } from "framer-motion"
import { Users } from "lucide-react"
import { SectionHeading } from "@/components/site/reveal"
import { Badge, useTopGuilds } from "./servers"

/** Servidores reales que usan lowest, como la sección "Loved and Trusted" de bleed. */
export function TrustedSection() {
  const guilds = useTopGuilds().slice(0, 6)
  if (!guilds.length) return null

  return (
    <section className="relative px-5 py-24">
      <SectionHeading
        icon={<Users className="h-6 w-6" />}
        title="*Trusted* by growing *Communities*"
        subtitle="Some of the servers that run lowest every day."
      />

      <div className="relative mx-auto mt-14 grid max-w-[1000px] gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {guilds.map((g, i) => (
          <motion.div
            key={g.id}
            initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
            whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.7, delay: (i % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -4 }}
            className="group relative overflow-hidden rounded-[28px] border border-white/[0.07] bg-[#0f0d14] p-6"
          >
            <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-brand-500/15 opacity-0 blur-[60px] transition-opacity duration-500 group-hover:opacity-100" />
            <div className="relative flex items-center gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={g.icon} alt="" className="h-14 w-14 rounded-full object-cover ring-1 ring-white/10" loading="lazy" />
              <div className="min-w-0 leading-tight">
                <p className="flex items-center gap-2 font-semibold text-white">
                  <span className="truncate">{g.name}</span>
                  {g.badge && <Badge type={g.badge} />}
                </p>
                <p className="mt-1 text-sm text-white/50">{g.members.toLocaleString("en-US")} members</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
