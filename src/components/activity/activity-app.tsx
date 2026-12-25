"use client"

import { useState } from "react"
import { Home, Library, Radio, Search, Settings } from "lucide-react"
import { useActivity } from "@/lib/activity/use-activity"
import { useMessages } from "@/components/site/locale"
import { activityMessages, translateError } from "@/lib/i18n/areas/activity"
import { DEFAULT_COLOR } from "@/lib/activity/state"
import { PlayerBar } from "./player-bar"
import { BrowseView, HomeView, LibraryView, LyricsPanel, SearchView } from "./views"

type Tab = "home" | "browse" | "library"
const TABS: { id: Tab; icon: typeof Home }[] = [
  { id: "home", icon: Home },
  { id: "browse", icon: Radio },
  { id: "library", icon: Library },
]

function hexToRgb(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`
}

export function ActivityApp() {
  const api = useActivity()
  const t = useMessages(activityMessages)
  const [tab, setTab] = useState<Tab>("home")
  const [searching, setSearching] = useState(false)
  const [q, setQ] = useState("")
  const [lyrics, setLyrics] = useState(false)
  const [menu, setMenu] = useState(false)

  const color = api.state.color ?? DEFAULT_COLOR
  const rgb = hexToRgb(color)
  const style = {
    "--accent": color,
    background: `linear-gradient(165deg, rgba(${rgb},0.65) 0%, rgba(${rgb},0.18) 38%, #09080d 85%), #09080d`,
    transition: "background 0.8s",
  } as React.CSSProperties

  if (api.phase !== "ready") {
    return (
      <div style={style} className="fixed inset-0 flex items-center justify-center p-6 text-center text-white">
        <p className="text-sm text-white/70">{api.phase === "error" ? translateError(api.error, t) : t("app.connecting")}</p>
      </div>
    )
  }

  const pill = (active: boolean) => `flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition ${active ? "bg-white text-black" : "text-white/80 hover:bg-white/10"}`

  return (
    <div style={style} className="fixed inset-0 flex flex-col overflow-hidden text-white">
      <header className="flex shrink-0 items-center gap-2 px-3 py-3 pt-[calc(0.75rem+var(--discord-safe-area-inset-top,env(safe-area-inset-top,0px)))] sm:px-5">
        <nav className="flex items-center gap-1 overflow-x-auto rounded-full bg-black/25 p-1 backdrop-blur">
          {TABS.map(({ id, icon: Icon }) => (
            <button key={id} onClick={() => { setTab(id); setSearching(false) }} className={pill(!searching && tab === id)}>
              <Icon className="h-4 w-4" /><span className="hidden sm:inline">{t(`tab.${id}`)}</span>
            </button>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <button aria-label={t("app.search")} onClick={() => setSearching((v) => !v)} className={`flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/15 ${searching ? "bg-white/20" : ""}`}><Search className="h-4 w-4" /></button>
          <div className="relative">
            <button aria-label={t("app.settings")} onClick={() => setMenu((v) => !v)} className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/15"><Settings className="h-4 w-4" /></button>
            {menu && (
              <div className="absolute right-0 top-11 z-30 w-60 space-y-2 rounded-xl border border-white/10 bg-black/80 p-3 text-sm backdrop-blur-xl">
                <label className="flex items-center justify-between">Auto-Mix
                  <input type="checkbox" checked={api.state.autoplay} onChange={() => api.control("automix")} className="accent-[var(--accent)]" /></label>
                <label className="flex items-center justify-between">Auto-DJ
                  <input type="checkbox" checked={api.state.autodj} onChange={() => api.control("autodj")} className="accent-[var(--accent)]" /></label>
                <p className="text-xs text-white/50">{api.mode === "demo" ? t("app.demoMode") : api.online ? t("app.connected") : t("app.botSilent")}</p>
              </div>
            )}
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {api.user?.avatar ? <img src={api.user.avatar} alt="" className="h-8 w-8 rounded-full" /> :
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-xs font-semibold uppercase">{api.user?.name?.[0] ?? "?"}</div>}
        </div>
      </header>

      {api.error && api.mode === "discord" ? <p role="alert" className="mx-4 mb-1 rounded-lg bg-red-500/20 px-3 py-1.5 text-xs">{translateError(api.error, t)} <button className="underline" onClick={api.dismissError}>{t("app.dismiss")}</button></p> : !api.online && api.mode === "discord" && (
        <p className="mx-4 mb-1 rounded-lg bg-red-500/20 px-3 py-1.5 text-xs">{t("app.retrying")}</p>
      )}

      <div className="relative min-h-0 flex-1">
        <main className="h-full overflow-y-auto" onClick={() => menu && setMenu(false)}>
          {searching ? <SearchView api={api} q={q} setQ={setQ} /> :
            tab === "home" ? <HomeView api={api} /> :
            tab === "browse" ? <BrowseView api={api} /> : <LibraryView api={api} />}
        </main>
        {lyrics && <LyricsPanel api={api} onClose={() => setLyrics(false)} />}
      </div>
      {api.added && <p role="status" className="pointer-events-none mx-auto mb-2 max-w-[90%] truncate rounded-full bg-white px-4 py-1.5 text-xs font-medium text-black">{t("app.added", { name: api.added })}</p>}
      <PlayerBar api={api} onLyrics={() => setLyrics((v) => !v)} onQueue={() => { setSearching(false); setLyrics(false); setTab("library") }} />
    </div>
  )
}

