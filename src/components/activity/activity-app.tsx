"use client"

import { recapYear } from "./art"
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react"
import { Search, Settings, Users } from "lucide-react"
import { useActivity, type ActivityApi } from "@/lib/activity/use-activity"
import { useMessages } from "@/components/site/locale"
import { activityMessages, translateError } from "@/lib/i18n/areas/activity"
import { hubMessages } from "@/lib/i18n/areas/activity-hub"
import { DEFAULT_COLOR, img } from "@/lib/activity/state"
import { colorFor, usePrefs } from "@/lib/activity/prefs"
import { play, setSounds, unlockSounds } from "@/lib/activity/sounds"
import type { Track } from "@/lib/activity/types"
import { MiniPlayer, NowPanel, PlayerBar } from "./player-bar"
import { HomeView, LyricsView, QueueView } from "./views"
import { SearchDialog } from "./search"
import { CollectionView, UiContext, type Collection } from "./browse"
import { LibraryView, SaveMenu } from "./library"
import { BattleView } from "./battle"
import { FiltersPanel, SettingsPanel } from "./panels"
import { HubView, type HubData, type HubInfo, type Screen } from "./hub"
import { PetsView, WrappedView } from "./screens"
import { SettingsView } from "./settings"
import { Loading, Logo, Motion, Splash } from "./brand"
import { MiniView, useMinimised } from "./mini"
import { Warp, useToast, type Origin } from "./motion"

const TABS = ["home", "lyrics", "queue", "library", "battle"] as const
type Tab = (typeof TABS)[number]
type Panel = "settings" | "filters" | "save" | null
type Window = Exclude<Screen, "hub">

function hexToRgb(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`
}

/** Keeps a closed window as it was, so the position tick and polls don't redraw it. */
const Keep = memo(function Keep({ children }: { active: boolean; children: React.ReactNode }) {
  return <>{children}</>
}, (_, next) => !next.active)

const platform = () => {
  if (typeof navigator === "undefined") return undefined
  const forced = new URLSearchParams(window.location.search).get("mobile")
  if (forced) return forced
  return /iPhone|iPod/.test(navigator.userAgent) ? "ios" : /Android.*Mobile/.test(navigator.userAgent) ? "android" : undefined
}

export function ActivityApp() {
  const api = useActivity()
  const t = useMessages(activityMessages)
  const hub = useMessages(hubMessages)
  const [screen, setScreen] = useState<Screen>("hub")
  const [origins, setOrigins] = useState<Partial<Record<Window, Origin | null>>>({})
  const [covered, setCovered] = useState(false)
  const [tab, setTab] = useState<Tab>("home")
  const [searching, setSearching] = useState(false)
  const [sheet, setSheet] = useState(false)
  const [panel, setPanel] = useState<Panel>(null)
  const [saving, setSaving] = useState<Track | null>(null)
  const [undo, setUndo] = useState<Track | null>(null)
  const [collection, setCollection] = useState<Collection | null>(null)
  const [hubData, setHubData] = useState<HubData | null>(null)
  const [intro, setIntro] = useState<"run" | "leave" | "done">("run")
  const [late, setLate] = useState(false)
  const [message, setMessage] = useToast()
  const [mobile, setMobile] = useState<string>()
  const overlay = useRef<HTMLDivElement>(null)
  const { mini, size } = useMinimised(api.layout)
  // A command asked for the music screen. Set while rendering, so it is there before the first paint.
  const [opened, setOpened] = useState(0)
  if (api.opening !== opened) {
    setOpened(api.opening)
    setScreen("music")
    setPanel(null)
    setCollection(null)
    setSheet(false)
  }
  const { prefs, change, reset } = usePrefs(hubData?.defaults)
  const { load, act, phase, voice, recheck, control: rawControl } = api

  useEffect(() => { setMobile(platform()); return unlockSounds() }, [])
  useEffect(() => { setSounds(prefs.sounds) }, [prefs.sounds])

  // The music screen redraws once its window has finished growing, not during.
  const [settled, setSettled] = useState(false)
  useEffect(() => {
    if (screen !== "music") { setSettled(false); return }
    const timer = setTimeout(() => setSettled(true), 360)
    return () => clearTimeout(timer)
  }, [screen])
  const show = useCallback((next: Screen, origin?: Origin) => {
    if (next !== "hub") setOrigins((o) => ({ ...o, [next]: origin ?? null }))
    setScreen(next)
    setPanel(null)
    setCollection(null)
    setSheet(false)
    setSearching(false)
  }, [])
  const back = useCallback(() => show("hub"), [show])
  // The hub stops painting once a window covers it.
  useEffect(() => {
    if (screen === "hub") { setCovered(false); return }
    const timer = setTimeout(() => setCovered(true), 420)
    return () => clearTimeout(timer)
  }, [screen])

  useEffect(() => {
    if (phase !== "ready") return
    let dead = false
    const poll = () => load<HubData>("hub").then((r) => !dead && r && setHubData(r))
    poll()
    const timer = setInterval(poll, 20000)
    const idle = setTimeout(() => setLate(true), 900)
    return () => { dead = true; clearInterval(timer); clearTimeout(idle) }
  }, [load, phase, voice])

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

  const shownToast = message ?? (api.notice
    ? hub(api.notice.count > 1 ? "added.many" : "added.one", { name: api.notice.name, title: api.notice.title, count: api.notice.count - 1 })
    : api.added ? t("app.added", { name: api.added }) : null)
  useEffect(() => { if (shownToast) play("toast") }, [shownToast])

  const cur = api.state.current
  const info: HubInfo = useMemo(() => ({
    voice, title: cur?.title ?? null, artist: cur?.artist ?? null, artwork: cur?.artwork ?? null, paused: api.state.paused,
    pets: hubData?.pets ?? false, hasPet: Boolean(hubData?.hasPet), recap: Boolean(hubData?.recap),
  }), [voice, cur?.title, cur?.artist, cur?.artwork, api.state.paused, hubData?.pets, hubData?.hasPet, hubData?.recap])
  const paused = api.state.paused
  const toggle = useCallback(() => rawControl(paused ? "resume" : "pause"), [rawControl, paused])
  const soon = useCallback(() => setMessage(hub("hub.soon")), [setMessage, hub])
  const canManage = Boolean(hubData?.canManage)
  const prefsRef = useRef(prefs)
  prefsRef.current = prefs
  const share = useCallback(async () => {
    if (await act({ type: "hub.default", prefs: prefsRef.current })) setMessage(hub("hub.defaultSet"))
  }, [act, setMessage, hub])

  const color = api.state.color ?? DEFAULT_COLOR
  const rgb = hexToRgb(color)
  const root = {
    "--accent": color,
    background: "#0c0b10",
  } as React.CSSProperties

  // The loading screen lifts away as a card once everything is there; the plain mark just fades.
  const finishIntro = useCallback((fade?: boolean) => {
    setIntro("leave")
    const el = overlay.current
    if (!el?.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setIntro("done"); return }
    play("open")
    el.animate(
      fade ? [{ opacity: 1 }, { opacity: 0 }] : [{ transform: "none", opacity: 1, borderRadius: "0px" }, { transform: "scale(.72)", opacity: 1, borderRadius: "40px", offset: 0.55 }, { transform: "translate3d(0,-8%,0) scale(.5)", opacity: 0, borderRadius: "40px" }],
      { duration: fade ? 260 : 480, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" },
    ).onfinish = () => setIntro("done")
  }, [])

  // Every tap has its own small tick.
  const click = (e: React.MouseEvent) => {
    const button = (e.target as Element).closest("button")
    if (button) play(button.getAttribute("role") === "switch" ? "toggle" : "tap")
  }

  const year = recapYear()
  const shell = (children: React.ReactNode) => (
    <div data-activity data-mobile={mobile} onClickCapture={click} style={root} className="lw-root fixed inset-0 isolate select-none overflow-hidden text-white">
      <Motion />
      {/* Minimised, the screens stay mounted at their full size, so maximising returns to where you were. */}
      <div className={`absolute left-0 top-0 ${mini ? "pointer-events-none opacity-0" : "h-full w-full"}`} style={mini ? size ?? { width: "100%", height: "100%" } : undefined} inert={mini} data-paused={mini || undefined}>
        {children}
      </div>
      {mini && <MiniView screen={phase === "ready" ? screen : "music"} info={info} prefs={prefs} song={api.state.color} year={year} />}
    </div>
  )

  if (phase === "error") {
    return shell(
      <div className="h-full overflow-y-auto bg-[radial-gradient(90%_60%_at_50%_20%,#2a2145,#0c0b10)] pt-[var(--top,0px)]">
        <Splash title={api.denied ? hub("denied.title") : hub("error.title")} text={api.denied ? hub("denied.text") : translateError(api.error, t) ?? ""} action={hub("app.retry")} onAction={api.retry} />
      </div>,
    )
  }

  const ui = {
    open: (c: Collection) => { setPanel(null); setSearching(false); setCollection(c) },
    saveTo: (track: Track) => { setSaving(track); setPanel("save") },
    addSong: () => { show("music"); setSearching(true) },
  }
  const join = () => setMessage(hub("join.text"))
  // Outside voice everything can be browsed; playing asks to join first.
  const gated: ActivityApi = voice ? { ...api, like } : { ...api, like, enqueue: join, control: join }
  const goTab = (next: Tab) => { setTab(next); setCollection(null); setSheet(false); setPanel(null) }
  const art = img(cur?.artwork)
  const playerProps = {
    api: gated,
    onLyrics: () => goTab("lyrics"),
    onQueue: () => goTab("queue"),
    onFilters: () => setPanel((v) => (v === "filters" ? null : "filters")),
    onSave: () => { setSaving(api.state.current); setPanel("save") },
  }
  const needsVoice = !voice && tab !== "home" && tab !== "library"
  const split = !needsVoice && (tab === "lyrics" || tab === "queue" || tab === "library")
  const glass = "rounded-full bg-white/10"
  const content =
    needsVoice ? <Splash title={hub("join.title")} text={hub("join.text")} action={hub("join.check")} onAction={recheck} /> :
    tab === "home" ? <HomeView api={gated} onSettings={() => setPanel("settings")} /> :
    tab === "lyrics" ? <LyricsView api={gated} /> :
    tab === "queue" ? <QueueView api={gated} /> :
    tab === "library" ? <LibraryView api={gated} /> : <BattleView api={gated} />

  const music = (
    <div className="relative isolate flex h-full flex-col overflow-hidden" style={{ background: needsVoice
      ? `radial-gradient(100% 55% at 50% 18%, rgba(${rgb},0.34), transparent 100%), #141219`
      : `radial-gradient(110% 55% at 25% 0%, rgba(${rgb},0.24), transparent 100%), radial-gradient(90% 60% at 100% 100%, rgba(${rgb},0.12), transparent 100%), #100f13` }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {art && <img key={art} src={art} alt="" aria-hidden className="lw-fade pointer-events-none absolute inset-0 -z-10 h-full w-full scale-125 object-cover opacity-25 blur-3xl" />}
      <header className="grid shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-2 px-3 pb-2 pt-[calc(var(--top,0px)+0.5rem)] md:px-4">
        <button aria-label={hub("top.hub")} onClick={back} className={`col-start-2 row-start-1 flex h-10 w-10 items-center justify-center ${glass}`}>
          <Logo className="h-7 w-7 text-white/80" />
        </button>
        <nav className={`relative col-span-3 grid min-w-0 grid-cols-5 p-1 md:col-span-1 md:col-start-1 md:row-start-1 md:w-full md:max-w-[22rem] ${glass}`}>
          <span aria-hidden className="absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/5)] rounded-full bg-white/[.16] transition-transform duration-300 ease-[cubic-bezier(.3,1.15,.4,1)]" style={{ transform: `translateX(${TABS.indexOf(tab) * 100}%)` }} />
          {TABS.map((id) => (
            <button key={id} aria-current={tab === id} onClick={() => goTab(id)} className={`relative truncate rounded-full py-2 text-[13px] font-medium ${tab === id ? "text-white" : "text-white/60"}`}>
              {hub(`tab.${id}`)}
            </button>
          ))}
        </nav>
        <div className="col-start-3 row-start-1 flex items-center gap-2 justify-self-end">
          <button aria-label={t("app.search")} onClick={() => setSearching(true)} className={`flex h-10 w-10 items-center justify-center gap-2 text-sm text-white/60 lg:w-56 lg:justify-start lg:px-3 ${glass}`}>
            <Search className="h-4 w-4" /><span className="hidden flex-1 text-left lg:inline">{t("app.search")}</span><kbd className="hidden rounded bg-white/10 px-1.5 text-xs lg:inline">/</kbd>
          </button>
          {(hubData?.listeners?.length ?? 0) > 0 && <span className={`hidden h-10 items-center gap-1.5 px-3 text-sm sm:flex ${glass}`}><Users className="h-4 w-4" />{hubData!.listeners!.length}</span>}
          <button aria-label={t("app.settings")} onClick={() => setPanel((v) => (v === "settings" ? null : "settings"))} className={`hidden h-10 w-10 items-center justify-center md:flex ${glass}`}><Settings className="h-4 w-4" /></button>
        </div>
      </header>

      {api.error && api.mode === "discord" ? <p role="alert" className="mx-4 mb-1 rounded-lg bg-red-500/20 px-3 py-1.5 text-xs">{translateError(api.error, t)} <button className="underline" onClick={api.dismissError}>{t("app.dismiss")}</button></p> : !api.online && api.mode === "discord" && (
        <p className="mx-4 mb-1 rounded-lg bg-red-500/20 px-3 py-1.5 text-xs">{t("app.retrying")}</p>
      )}

      <div className="relative min-h-0 flex-1">
        <div className={`flex h-full min-h-0 ${split ? "md:gap-3 md:px-4 md:pb-3" : ""}`}>
          {split && voice && <aside className="hidden w-64 shrink-0 overflow-y-auto rounded-2xl bg-black/30 p-3 md:block lg:w-72"><NowPanel {...playerProps} /></aside>}
          <main key={tab} onClick={() => panel && setPanel(null)}
            className={`lw-in h-full min-w-0 flex-1 overflow-y-auto pb-[var(--bottom,0px)] ${split ? "md:rounded-2xl md:bg-black/30" : ""}`}>
            {content}
          </main>
        </div>
        {collection && <CollectionView api={gated} item={collection} onClose={() => setCollection(null)} />}
        {sheet && (
          <div className="lw-sheet absolute inset-0 z-30 overflow-y-auto bg-[#0c0914] p-5 md:hidden">
            <button onClick={() => setSheet(false)} aria-label={hub("lib.close")} className="mx-auto mb-3 block h-1.5 w-12 rounded-full bg-white/30" />
            <NowPanel {...playerProps} />
          </div>
        )}
        {panel && (
          <div className="lw-pop absolute right-2 top-1 z-40 max-h-[calc(100%-0.5rem)] w-72 max-w-[calc(100%-1rem)] overflow-y-auto rounded-2xl border border-white/10 bg-[#141019] p-4 shadow-2xl">
            {panel === "settings" ? <>
              <SettingsPanel api={api} />
              <p className="mt-3 text-xs text-white/50">{api.mode === "demo" ? t("app.demoMode") : api.online ? t("app.connected") : t("app.botSilent")}</p>
            </> : panel === "filters" ? <FiltersPanel api={gated} /> : saving && <SaveMenu api={api} track={saving} onClose={() => setPanel(null)} />}
          </div>
        )}
      </div>

      {/* Desktop keeps the long bar on the home and battle screens; phones always get the mini player. */}
      {voice && cur && tab === "home" && <div className="hidden md:block"><PlayerBar {...playerProps} /></div>}
      {voice && cur && <div className="pb-[var(--bottom,0px)] md:hidden"><MiniPlayer {...playerProps} onOpen={() => setSheet(true)} /></div>}

      {searching && <SearchDialog api={gated} onClose={() => setSearching(false)} />}
    </div>
  )

  const windows: [Window, React.ReactNode][] = phase !== "ready" ? [] : [
    ["music", <Keep key="k" active={settled}>{music}</Keep>],
    ["wrapped", <WrappedView key="v" load={load} active={screen === "wrapped"} onBack={back} />],
    ["pets", <PetsView key="v" load={load} active={screen === "pets"} onBack={back} />],
    // The theme miniatures are drawn once the first screen has settled.
    ["settings", late || screen === "settings"
      ? <SettingsView key="v" prefs={prefs} change={change} reset={reset} share={canManage ? share : undefined} pets={info.pets} song={api.state.color} year={year} onBack={back} />
      : null],
  ]

  return shell(
    <UiContext.Provider value={ui}>
      {phase === "ready" && (
        <div className="absolute inset-0 z-[1]" style={{ visibility: covered ? "hidden" : "visible" }} data-paused={covered || undefined} inert={covered}>
          <HubView prefs={prefs} info={info} song={api.state.color} open={show} soon={soon} toggle={toggle} />
        </div>
      )}
      {windows.map(([id, view]) => <Warp key={id} open={screen === id} origin={origins[id] ?? null}>{view}</Warp>)}

      <div aria-live="polite" className="pointer-events-none absolute inset-x-0 bottom-[calc(var(--bottom,0px)+7rem)] z-50 flex justify-center px-4">
        {undo ? (
          <p className="lw-pop pointer-events-auto flex gap-3 rounded-full bg-white px-4 py-2 text-sm font-medium text-black">
            {hub("like.saved")}<button className="underline" onClick={() => like(undo, false)}>{hub("like.undo")}</button>
          </p>
        ) : shownToast && <p key={shownToast} className="lw-pop max-w-full truncate rounded-full border border-white/10 bg-[#26232f] px-5 py-2.5 text-sm font-semibold shadow-xl">{shownToast}</p>}
      </div>

      {intro !== "done" && (
        <div ref={overlay} className="absolute inset-0 z-[60] overflow-hidden">
          <Loading ready={phase === "ready"} music={api.opening > 0} onDone={finishIntro} />
        </div>
      )}
    </UiContext.Provider>,
  )
}
