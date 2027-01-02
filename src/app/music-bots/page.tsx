"use client"

import { Headphones } from "lucide-react"
import { PageHeader } from "@/components/kit"
import { MusicBotsGrid } from "@/components/home/music-bots"
import { useMessages } from "@/components/site/locale"
import { musicBotsMessages } from "@/lib/i18n/areas/music-bots"

export default function MusicBotsPage() {
  const m = useMessages(musicBotsMessages)
  return (
    <div className="pb-20">
      <PageHeader center icon={<Headphones className="h-5 w-5" />} title={m("bots.title")} lead={m("bots.subtitle")}>
        <div aria-hidden className="mt-7 flex flex-wrap justify-center gap-2">
          {["/play", "/music config", "/customize"].map(c => (
            <code key={c} className="ui-hairline rounded-full bg-brand-500/15 px-4 py-1.5 font-mono text-[12.5px] text-brand-100">{c}</code>
          ))}
        </div>
      </PageHeader>
      <div className="mx-auto max-w-[1100px] px-5">
        <MusicBotsGrid />
      </div>
    </div>
  )
}
