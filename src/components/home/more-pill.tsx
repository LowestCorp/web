"use client"

import Link from "next/link"
import { ArrowRight, SquareTerminal } from "lucide-react"
import { useMessages } from "@/components/site/locale"
import { homeMessages } from "@/lib/i18n/areas/home"
import { Reveal } from "@/components/kit/reveal"

/** "40+ more commands" with a light running around its border. */
export function MorePill({ count, href }: { count: string; href: string }) {
  const m = useMessages(homeMessages)
  return (
    <Reveal className="mt-12 flex justify-center">
      <Link href={href} className="ui-btn group overflow-hidden !px-0 text-[14px] shadow-[inset_0_0_0_2px_rgba(124,92,191,0.25)]">
        <span aria-hidden className="ui-fx absolute left-1/2 top-1/2 -z-20 -ml-[140px] -mt-[140px] h-[280px] w-[280px]">
          <span className="h-spin ui-loop block h-full w-full bg-[conic-gradient(from_0deg,transparent_0_290deg,#c4b5fd_360deg)]" />
        </span>
        <span aria-hidden className="absolute inset-[2px] -z-10 rounded-full bg-[#100d19]" />
        <span className="flex items-center gap-3 px-6">
          <SquareTerminal className="h-4 w-4 text-brand-300" />
          <span className="font-medium">
            <span className="font-bold text-brand-200">{count}</span> {m("more.commands")}
          </span>
          <ArrowRight className="h-4 w-4 text-brand-200 transition-transform group-hover:translate-x-1" />
        </span>
      </Link>
    </Reveal>
  )
}
