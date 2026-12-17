"use client"

import Link from "next/link"
import { useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { ChevronRight, HelpCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import { useSite } from "@/components/site/settings"
import { DiscordIcon } from "@/components/site/discord-icon"

type QA = { q: string; a: React.ReactNode }

const Code = ({ children }: { children: React.ReactNode }) => <code className="rounded-md bg-white/[0.07] px-1.5 py-0.5 font-mono text-[12.5px] text-brand-100">{children}</code>

function useSections(support: string, invite: string): { title: string; items: QA[] }[] {
  const A = ({ href, children }: { href: string; children: React.ReactNode }) => (
    <a href={href} target="_blank" rel="noreferrer" className="text-brand-200 underline-offset-2 hover:underline">
      {children}
    </a>
  )
  return [
    {
      title: "General",
      items: [
        {
          q: "What is lowest?",
          a: "lowest is an all-in-one Discord bot: moderation and security (antinuke, antiraid, fake permissions), VoiceMaster, music, Last.fm, levels, giveaways, starboard, logging and much more, with both prefix and slash commands.",
        },
        {
          q: "Is lowest free to use?",
          a: "Yes. Every feature of lowest is free. We may add optional extras in the future to support development, but the core tools will always stay free.",
        },
        {
          q: "How do I add lowest to my server?",
          a: (
            <>
              Use the <A href={invite}>invite link</A>, pick your server and keep the requested permissions. You need the <Code>Manage Server</Code> permission in that server.
            </>
          ),
        },
        {
          q: "What is the prefix?",
          a: (
            <>
              The default prefix is <Code>,</Code> and you can change it with <Code>,prefix set (symbol)</Code>. Most commands also work as slash commands, just type <Code>/</Code>.
            </>
          ),
        },
      ],
    },
    {
      title: "Setup",
      items: [
        {
          q: "How do I protect my server?",
          a: (
            <>
              Run <Code>,antinuke</Code> to open the antinuke panel and turn on the modules you want, then <Code>,antiraid</Code> for mass joins and new accounts. Only the server owner and antinuke admins can change these settings.
            </>
          ),
        },
        {
          q: "How do I set up welcome messages?",
          a: (
            <>
              Build the message in the <Link href="/builder" className="text-brand-200 underline-offset-2 hover:underline">Builder</Link>, copy the script and run <Code>,welcome add #channel (script)</Code>. Goodbye and boost messages work the same way.
            </>
          ),
        },
        {
          q: "How do I set up VoiceMaster?",
          a: (
            <>
              Run <Code>,voicemaster setup</Code>. lowest creates the Join to Create channel and the interface panel. Members get their own voice channel when they join it.
            </>
          ),
        },
      ],
    },
    {
      title: "Permissions",
      items: [
        {
          q: "Why isn't lowest responding?",
          a: "Make sure lowest can view the channel, send messages and embed links there, and that you're using the right prefix. If a command was disabled by the server staff, it won't run.",
        },
        {
          q: "Why can't lowest give or remove a role?",
          a: "Discord only lets bots manage roles that are below their own highest role. Move the lowest role above the roles you want it to manage and make sure it has Manage Roles.",
        },
      ],
    },
    {
      title: "Support",
      items: [
        {
          q: "Where can I get help if I'm confused or have any questions?",
          a: (
            <>
              Join our <A href={support}>Support Server</A>. You can ask in the support channel or open a ticket for anything more serious.
            </>
          ),
        },
        {
          q: "How do I report a bug or suggest a feature?",
          a: (
            <>
              Open a ticket in the <A href={support}>Support Server</A> with what happened and the command you used. Screenshots help a lot.
            </>
          ),
        },
      ],
    },
  ]
}

function Item({ qa, open, onToggle, first }: { qa: QA; open: boolean; onToggle: () => void; first: boolean }) {
  return (
    <div className={cn(!first && "border-t border-white/[0.06]")}>
      <button onClick={onToggle} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[15px] font-medium transition hover:bg-white/[0.02]">
        {qa.q}
        <ChevronRight className={cn("h-4 w-4 shrink-0 text-white/40 transition-transform duration-200", open && "rotate-90 text-white/70")} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
            <div className="px-5 pb-5 text-[14.5px] leading-relaxed text-white/60">{qa.a}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function FaqPage() {
  const site = useSite()
  const sections = useSections(site.links.support, site.links.invite)
  const [open, setOpen] = useState<string | null>(null)

  return (
    <div className="mx-auto max-w-[1000px] px-5 pb-10 pt-14">
      <div className="flex flex-wrap items-end justify-between gap-5 border-b border-white/[0.07] pb-8">
        <div>
          <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-brand-200">
            <HelpCircle className="h-5 w-5" />
          </span>
          <h1 className="mt-6 font-display text-[34px] font-semibold tracking-tight">FAQ</h1>
          <p className="mt-2 text-[15px] text-white/50">Find answers to common questions about {site.name}.</p>
        </div>
        <a
          href={site.links.support}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-2.5 text-[13.5px] font-medium transition hover:bg-white/[0.07]"
        >
          <DiscordIcon className="h-4 w-4" /> Make a Ticket
        </a>
      </div>

      <div className="mt-8 space-y-8">
        {sections.map((s, si) => (
          <motion.section
            key={s.title}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: si * 0.06, duration: 0.4 }}
            className="grid gap-4 md:grid-cols-[260px_1fr]"
          >
            <h2 className="pt-4 text-lg font-semibold">{s.title}</h2>
            <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.02]">
              {s.items.map((qa, i) => (
                <Item key={qa.q} qa={qa} first={i === 0} open={open === qa.q} onToggle={() => setOpen(o => (o === qa.q ? null : qa.q))} />
              ))}
            </div>
          </motion.section>
        ))}
      </div>
    </div>
  )
}
