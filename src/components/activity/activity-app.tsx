"use client"

import { useEffect, useState } from "react"
import { Search, Settings, Users } from "lucide-react"
import { useActivity } from "@/lib/activity/use-activity"
import { useMessages } from "@/components/site/locale"
import { activityMessages, translateError } from "@/lib/i18n/areas/activity"
import { hubMessages } from "@/lib/i18n/areas/activity-hub"
import { DEFAULT_COLOR, img } from "@/lib/activity/state"
import type { Track } from "@/lib/activity/types"
import { MiniPlayer, NowPanel, PlayerBar } from "./player-bar"
import { HomeView, LyricsView, QueueView } from "./views"
import { SearchDialog } from "./search"
import { CollectionView, UiContext, type Collection } from "./browse"
import { LibraryView, SaveMenu } from "./library"
import { BattleView } from "./battle"
import { FiltersPanel, SettingsPanel } from "./panels"
import { HubView, PetsView, WrappedView, type Screen } from "./hub"
import { Logo, Motion, Unavailable, Vinyl } from "./brand"

const TABS = ["home", "lyrics", "queue", "library", "battle"] as const
type Tab = (typeof TABS)[number]
type Panel = "settings" | "filters" | "save" | null

function hexToRgb(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`
}

export function ActivityApp() {
  const api = useActivity()
  const t = useMessages(activityMessages)
  const hub = useMessages(hubMessages)
  const [screen, setScreen] = useState<Screen>("hub")
  const [tab, setTab] = useState<Tab>("home")
  const [searching, setSearching] = useState(false)
  const [sheet, setSheet] = useState(false)
  const [panel, setPanel] = useState<Panel>(null)
  const [saving, setSaving] = useState<Track | null>(null)
  const [undo, setUndo] = useState<Track | null>(null)
  const [collection, setCollection] = useState<Collection | null>(null)
  const [people, setPeople] = useState(0)
  const ui = {
    open: (c: Collection) => { setPanel(null); setSearching(false); setCollection(c) },
    saveTo: (track: Track) => { setSaving(track); setPanel("save") },
    addSong: () => { setScreen("music"); setSearching(true) },
  }
  const goTab = (next: Tab) => { setScreen("music"); setTab(next); setCollection(null); setSheet(false); setPanel(null) }

  const { load, phase } = api
  useEffect(() => {
    if (phase !== "ready") return
    let dead = false
    const poll = () => load<{ listeners?: unknown[] }>("hub").then((r) => !dead && setPeople(r?.listeners?.length ?? 0))
    poll()
    const timer = setInterval(poll, 20000)
    return () => { dead = true; clearInterval(timer) }
  }, [load, phase])

  // "/" searches, Escape closes what is on top.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setSearching(false); setPanel(null); setSheet(false) }
      else if (e.key === "/" && !(e.target instanceof HTMLInputElement)) { e.preventDefault(); setScreen("music"); setSearching(true) }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  // Offers to undo a heart for a few seconds.
  const like: typeof api.like = (track, on) => {
    api.like(track, on)
    setUndo(on ? track : null)
  }
  useEffect(() => {
    if (!undo) return
    const timer = setTimeout(() => setUndo(null), 4000)
    return () => clearTimeout(timer)
  }, [undo])

  const color = api.state.color ?? DEFAULT_COLOR
  const rgb = hexToRgb(color)
  const style = {
    "--accent": color,
    background: `radial-gradient(80% 60% at 15% 0%, rgba(${rgb},0.45), transparent 70%), radial-gradient(70% 60% at 90% 100%, rgba(${rgb},0.3), transparent 70%), #09080d`,
    transition: "background 0.8s",
  } as React.CSSProperties

  if (api.phase !== "ready") {
    return (
      <div style={style} className="fixed inset-0 flex items-center justify-center p-6 text-white">
        <Motion />
        {api.phase === "error"
          ? <Unavailable title={hub("error.title")} text={translateError(api.error, t) ?? ""} action={hub("app.retry")} onRetry={api.retry} />
          : <div role="status"><Vinyl /><p className="sr-only">{t("app.connecting")}</p></div>}
      </div>
    )
  }

  const music = screen === "music"
  const toast = api.notice
    ? hub(api.notice.count > 1 ? "added.many" : "added.one", { name: api.notice.name, title: api.notice.title, count: api.notice.count - 1 })
    : api.added ? t("app.added", { name: api.added }) : null
  const art = img(api.state.current?.artwork)
  const playerProps = {
    api: { ...api, like },
    onLyrics: () => goTab("lyrics"),
    onQueue: () => goTab("queue"),
    onFilters: () => setPanel((v) => (v === "filters" ? null : "filters")),
    onSave: () => { setSaving(api.state.current); setPanel("save") },
  }
  const split = music && (tab === "lyrics" || tab === "queue" || tab === "library")
  const glass = "rounded-full bg-white/10 backdrop-blur-xl"
  const content =
    tab === "home" ? <HomeView api={api} onSettings={() => setPanel("settings")} /> :
    tab === "lyrics" ? <LyricsView api={api} /> :
    tab === "queue" ? <QueueView api={api} /> :
    tab === "library" ? <LibraryView api={{ ...api, like }} /> : <BattleView api={api} />

  return (
    <UiContext.Provider value={ui}>
    <div style={style} className="fixed inset-0 isolate flex flex-col overflow-hidden text-white">
      <Motion />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {art && <img key={art} src={art} alt="" aria-hidden className="lw-in pointer-events-none absolute inset-0 -z-10 h-full w-full scale-125 object-cover opacity-30 blur-3xl" />}

      {music && (
        <header className="grid shrink-0 grid-cols-[1fr_auto] items-center gap-2 px-3 py-2 pt-[calc(0.5rem+var(--discord-safe-area-inset-top,env(safe-area-inset-top,0px)))] md:grid-cols-[1fr_auto_1fr] md:px-4">
          <button aria-label={hub("top.hub")} onClick={() => { setScreen("hub"); setPanel(null); setCollection(null) }}
            className={`col-span-2 flex items-center gap-1.5 justify-self-center px-3 py-1.5 text-xs font-semibold hover:bg-white/20 md:order-2 md:col-span-1 ${glass}`}>
            <Logo className="h-4 w-4" />{hub("top.hub")}
          </button>
          <nav className={`relative grid min-w-0 max-w-md grid-cols-5 p-1 md:order-1 md:w-[22rem] md:justify-self-start ${glass}`}>
            <span aria-hidden className="absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/5)] rounded-full bg-white/20 transition-transform duration-300 ease-out" style={{ transform: `translateX(${TABS.indexOf(tab) * 100}%)` }} />
            {TABS.map((id) => (
              <button key={id} aria-current={tab === id} onClick={() => goTab(id)} className={`relative truncate rounded-full py-1.5 text-xs font-medium transition-colors sm:text-sm ${tab === id ? "text-white" : "text-white/60 hover:text-white"}`}>
                {hub(`tab.${id}`)}
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-2 justify-self-end md:order-3">
            <button aria-label={t("app.search")} onClick={() => setSearching(true)} className={`flex h-9 w-9 items-center justify-center gap-2 text-sm text-white/60 hover:bg-white/20 lg:w-56 lg:justify-start lg:px-3 ${glass}`}>
              <Search className="h-4 w-4" /><span className="hidden flex-1 text-left lg:inline">{t("app.search")}</span><kbd className="hidden rounded bg-white/10 px-1.5 text-xs lg:inline">/</kbd>
            </button>
            {people > 0 && <span className={`hidden h-9 items-center gap-1.5 px-3 text-sm sm:flex ${glass}`}><Users className="h-4 w-4" />{people}</span>}
            <button aria-label={t("app.settings")} onClick={() => setPanel((v) => (v === "settings" ? null : "settings"))} className={`hidden h-9 w-9 items-center justify-center hover:bg-white/20 md:flex ${glass}`}><Settings className="h-4 w-4" /></button>
          </div>
        </header>
      )}

      {api.error && api.mode === "discord" ? <p role="alert" className="mx-4 mb-1 rounded-lg bg-red-500/20 px-3 py-1.5 text-xs">{translateError(api.error, t)} <button className="underline" onClick={api.dismissError}>{t("app.dismiss")}</button></p> : !api.online && api.mode === "discord" && (
        <p className="mx-4 mb-1 rounded-lg bg-red-500/20 px-3 py-1.5 text-xs">{t("app.retrying")}</p>
      )}

      <div className="relative min-h-0 flex-1">
        <div className={`flex h-full min-h-0 ${split ? "md:gap-3 md:px-4 md:pb-3" : ""}`}>
          {split && <aside className="hidden w-64 shrink-0 overflow-y-auto rounded-2xl bg-black/25 p-3 backdrop-blur-xl md:block lg:w-72"><NowPanel {...playerProps} /></aside>}
          <main key={`${screen}-${tab}`} onClick={() => panel && setPanel(null)}
            className={`lw-in h-full min-w-0 flex-1 overflow-y-auto ${split ? "md:rounded-2xl md:bg-black/25 md:backdrop-blur-xl" : ""}`}>
            {screen === "hub" ? <HubView api={api} open={(s) => { setScreen(s); setCollection(null) }} /> :
              screen === "wrapped" ? <WrappedView api={api} onBack={() => setScreen("hub")} /> :
              screen === "pets" ? <PetsView api={api} onBack={() => setScreen("hub")} /> : content}
          </main>
        </div>
        {collection && <CollectionView api={api} item={collection} onClose={() => setCollection(null)} />}
        {sheet && (
          <div className="lw-in absolute inset-0 z-30 overflow-y-auto bg-[#0c0914]/95 p-5 backdrop-blur-xl md:hidden">
            <button onClick={() => setSheet(false)} aria-label={hub("lib.close")} className="mx-auto mb-3 block h-1.5 w-12 rounded-full bg-white/30" />
            <NowPanel {...playerProps} />
          </div>
        )}
        {panel && (
          <div className="lw-pop absolute right-2 top-1 z-40 max-h-[calc(100%-0.5rem)] w-72 max-w-[calc(100%-1rem)] overflow-y-auto rounded-2xl border border-white/10 bg-[#141019]/95 p-4 shadow-2xl backdrop-blur-xl">
            {panel === "settings" ? <>
              <SettingsPanel api={api} />
              <p className="mt-3 text-xs text-white/50">{api.mode === "demo" ? t("app.demoMode") : api.online ? t("app.connected") : t("app.botSilent")}</p>
            </> : panel === "filters" ? <FiltersPanel api={api} /> : saving && <SaveMenu api={api} track={saving} onClose={() => setPanel(null)} />}
          </div>
        )}
      </div>

      {undo ? (
        <p role="status" className="lw-pop mx-auto mb-2 flex gap-3 rounded-full bg-white px-4 py-1.5 text-xs font-medium text-black">
          {hub("like.saved")}<button className="underline" onClick={() => like(undo, false)}>{hub("like.undo")}</button>
        </p>
      ) : toast && <p role="status" className="lw-pop pointer-events-none mx-auto mb-2 max-w-[90%] truncate rounded-full bg-white px-4 py-1.5 text-xs font-medium text-black">{toast}</p>}

      {/* Desktop keeps the long bar on the home and battle screens; phones always get the mini player. */}
      {music && api.state.current && tab === "home" && <div className="hidden md:block"><PlayerBar {...playerProps} /></div>}
      {music && api.state.current && <div className="md:hidden"><MiniPlayer {...playerProps} onOpen={() => setSheet(true)} /></div>}

      {searching && <SearchDialog api={{ ...api, like }} onClose={() => setSearching(false)} />}
    </div>
    </UiContext.Provider>
  )
}
