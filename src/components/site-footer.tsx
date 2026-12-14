import Image from "next/image"
import Link from "next/link"
import { site } from "@/lib/site"

const columns = [
  {
    title: "Bot",
    links: [
      { href: "/commands", label: "Commands" },
      { href: "/invite", label: "Invite" },
      { href: "/status", label: "Status" },
    ],
  },
  {
    title: "Resources",
    links: [
      { href: "/docs", label: "Docs" },
      { href: "/faq", label: "FAQ" },
      { href: "/tools/embed", label: "Embed builder" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/terms", label: "Terms" },
      { href: "/privacy", label: "Privacy" },
    ],
  },
]

export function SiteFooter() {
  return (
    <footer className="relative z-10 border-t border-white/[0.06]">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <div className="flex items-center gap-2.5">
            <Image src="/lowest.png" alt="lowest" width={28} height={28} className="rounded-lg" />
            <span className="font-display text-lg font-semibold">lowest</span>
          </div>
          <p className="mt-3 max-w-xs text-sm text-white/45">
            Free, fast and clean. Built for communities that want everything in one bot.
          </p>
          <a href={site.discord} className="mt-4 inline-block text-sm text-brand-300 hover:text-brand-200">
            Join the support server →
          </a>
        </div>
        {columns.map(col => (
          <div key={col.title}>
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-white/35">{col.title}</p>
            <ul className="mt-4 space-y-2.5">
              {col.links.map(l => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-white/60 transition-colors hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/[0.04] py-6 text-center text-xs text-white/30">
        © {new Date().getFullYear()} lowest · not affiliated with Discord
      </div>
    </footer>
  )
}
