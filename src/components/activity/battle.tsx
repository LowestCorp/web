"use client"

import { useCallback, useEffect, useState } from "react"
import { Crown, Flame, Lock } from "lucide-react"
import type { ActivityApi } from "@/lib/activity/use-activity"
import type { Track } from "@/lib/activity/types"
import { useMessages } from "@/components/site/locale"
import { hubMessages, type HubKey } from "@/lib/i18n/areas/activity-hub"
import { Cover, TrackRow, chip, primary, field } from "./parts"
import { Waveform } from "./player-bar"

type Side = "a" | "b"
interface Person { name: string; avatar: string | null }
type Seat = (Person & { you: boolean }) | null
interface Battle {
  round: number; rounds: number; phase: "pick" | "vote" | "done"; prompt: string; mySeat: Side | null
  seats: Record<Side, Seat>; songs: Record<Side, Track | null>; locked: Record<Side, boolean>
  votes: Record<Side, number>; mine: Side | null; canVote: boolean; voted: Record<Side, unknown[]>
  left: number; holding: number; matchPoint: boolean; setlist: Track[]
  champion: (Person & { crowns: number }) | null
  standings: (Person & { crowns: number })[]
  stats: { hold: { name: string; n: number }; closest: { name: string; margin: number }; comeback: { name: string; down: number } | null; voters: number } | null
}

function SongSearch({ onPick }: { onPick: (t: Track) => void }) {
  const t = useMessages(hubMessages)
  const [q, setQ] = useState("")
  const [hits, setHits] = useState<Track[]>([])
  useEffect(() => {
    if (q.trim().length < 2) { setHits([]); return }
    let dead = false
    const timer = setTimeout(() => {
      fetch(`/api/activity/search?q=${encodeURIComponent(q.trim())}`).then((r) => r.json()).then((j) => !dead && setHits((j.tracks ?? []).slice(0, 5))).catch(() => {})
    }, 350)
    return () => { dead = true; clearTimeout(timer) }
  }, [q])
  return (
    <div className="mx-auto mt-4 max-w-md">
      <p className="mb-1 text-center text-sm font-medium">{t("battle.lockYour")}</p>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("battle.pick")} className={field} />
      {hits.map((track, i) => <TrackRow key={track.url ?? i} t={track} onClick={() => { setQ(""); onPick(track) }} />)}
    </div>
  )
}

const Face = ({ p, className }: { p: Person; className: string }) => <Cover src={p.avatar} className={`rounded-full ${className}`} />

export function BattleView({ api }: { api: ActivityApi }) {
  const t = useMessages(hubMessages)
  const [battle, setBattle] = useState<Battle | null>(null)
  const [left, setLeft] = useState(0)
  const [saved, setSaved] = useState(false)
  const [name, setName] = useState("")
  const [busy, setBusy] = useState(false)
  const [people, setPeople] = useState(1)
  const { load, act, mode } = api

  const show = useCallback((b: Battle | null) => { setBattle(b); setLeft(b?.left ?? 0) }, [])
  useEffect(() => {
    let dead = false
    const poll = () => load<{ battle: Battle | null; listeners: number }>("battle").then((r) => { if (!dead && r) { show(r.battle); setPeople(r.listeners) } })
    poll()
    const timer = setInterval(poll, 2000)
    const tick = setInterval(() => setLeft((v) => Math.max(0, v - 1000)), 1000)
    return () => { dead = true; clearInterval(timer); clearInterval(tick) }
  }, [load, show])

  const run = async (body: Record<string, unknown> & { type: string }) => {
    setBusy(true)
    const res = await act(body)
    if (res && "battle" in res) show(res.battle as Battle | null)
    setBusy(false)
    return res
  }
  const start = () => { setSaved(false); run({ type: "battle.start" }) }

  if (!battle) return (
    <div className="mx-auto max-w-md px-4 py-6 text-center">
      <Crown className="mx-auto h-10 w-10 text-[var(--accent)]" />
      <h1 className="mt-3 text-2xl font-bold">{t("battle.title")}</h1>
      <p className="mt-2 text-sm text-white/60">{t("battle.intro")}</p>
      <ol className="mx-auto mt-4 space-y-2 text-left text-sm">
        {(["battle.how1", "battle.how2", "battle.how3"] as const).map((key, i) => (
          <li key={key} className="flex gap-3 rounded-xl bg-white/5 p-3"><span className="font-bold text-[var(--accent)]">{i + 1}</span>{t(key)}</li>
        ))}
      </ol>
      {mode === "demo" ? <p className="mt-4 text-sm text-white/50">{t("discordOnly")}</p> : people < 2 && (
        <div className="mt-4 rounded-xl border border-dashed border-white/20 p-3" role="status">
          <p className="animate-pulse font-semibold">{t("battle.waiting")}</p>
          <p className="text-xs text-white/60">{t("battle.waitingText")}</p>
        </div>
      )}
      <button disabled={busy || people < 2} onClick={start} className={`${primary} mt-5 disabled:opacity-40`}>{t("battle.start")}</button>
    </div>
  )

  if (battle.champion && battle.stats) {
    const c = battle.champion, s = battle.stats
    const stats: [HubKey, string][] = [
      ["battle.longestHold", t("battle.holdText", { name: s.hold.name, n: s.hold.n })],
      ["battle.closestCall", t("battle.closeText", { name: s.closest.name, n: s.closest.margin })],
      ["battle.comeback", s.comeback ? t("battle.comebackText", { name: s.comeback.name, n: s.comeback.down }) : t("battle.noComeback")],
    ]
    const best = battle.setlist[0]
    return (
      <div className="lw-in mx-auto grid max-w-4xl items-start gap-3 px-4 py-4 md:grid-cols-[14rem_1fr]">
        {best && (
          <div className="rounded-2xl bg-black/30 p-3">
            <Cover src={best.artwork} className="mx-auto aspect-square w-full max-w-56 rounded-xl shadow-2xl" />
            <p className="mt-2 truncate font-bold">{best.title}</p>
            <p className="truncate text-sm text-white/60">{best.artist}</p>
          </div>
        )}
        <div className="min-w-0 rounded-2xl bg-black/30 p-4">
          <div className="flex items-center gap-3">
            <span className="relative">
              <Crown className="absolute -top-3 left-1/2 h-5 w-5 -translate-x-1/2 fill-amber-300 text-amber-300" />
              <Face p={c} className="h-14 w-14" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-amber-300">{t("battle.champion")}</p>
              <p className="truncate text-3xl font-bold">{c.name}</p>
            </div>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            {stats.map(([label, value]) => (
              <div key={label}><p className="text-xs font-semibold">{t(label)}</p><p className="text-xs text-white/60">{value}</p></div>
            ))}
          </div>
          <h2 className="mt-4 text-xs font-semibold">{t("battle.standings")}</h2>
          <div className="mt-1 flex flex-wrap gap-2">
            {battle.standings.map((p) => (
              <span key={p.name} className="flex items-center gap-2 rounded-full bg-white/10 py-1 pl-1 pr-3 text-sm"><Face p={p} className="h-6 w-6" />{p.name}<Crown className="h-3 w-3" />{p.crowns}</span>
            ))}
          </div>
          <h2 className="mt-4 text-xs font-semibold">{t("battle.setlist")}</h2>
          <div className="mt-1 flex gap-1.5 overflow-x-auto pb-1">
            {battle.setlist.map((track, i) => <span key={`${track.title}-${i}`} title={`${track.title} · ${track.artist}`}><Cover src={track.artwork} className="h-10 w-10 rounded-md" /></span>)}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button className={primary} disabled={busy} onClick={start}>{t("battle.again")}</button>
            <button className={chip(false)} onClick={() => run({ type: "battle.end" })}>{t("hub.back")}</button>
            <button className={chip(false)} onClick={() => run({ type: "battle.queue" })}>{t("battle.queue")}</button>
          </div>
          <form className="mt-3 flex max-w-sm gap-2" onSubmit={async (e) => {
            e.preventDefault()
            if (name.trim() && await run({ type: "battle.save", name })) { setSaved(true); api.reloadLibrary() }
          }}>
            <input value={name} onChange={(e) => { setName(e.target.value); setSaved(false) }} maxLength={32} placeholder={t("lib.name")} className={field} />
            <button className={chip(false)}>{t(saved ? "battle.saved" : "battle.save")}</button>
          </form>
        </div>
      </div>
    )
  }

  const side = (key: Side) => {
    const seat = battle.seats[key], song = battle.songs[key]
    return (
      <div className={`relative flex min-w-0 flex-col items-center px-2 text-center ${key === "a" ? "md:pr-8" : "md:pl-8"}`}>
        <p className="flex h-5 items-center gap-1 text-xs font-semibold text-white/80">
          {key === "a" ? battle.holding > 0 ? <><Flame className="h-3 w-3" />{t("battle.holding", { n: battle.holding })}</> : t("battle.holdAux") : t("battle.challenger")}
        </p>
        {seat
          ? <p className="mt-1 flex max-w-full items-center gap-1.5 text-sm"><Face p={seat} className="h-6 w-6 shrink-0" /><span className="truncate">{seat.name}</span></p>
          : <p className="mt-1 text-sm text-white/60">{t("battle.seatOpen")}</p>}
        {song ? <Cover key={song.title} src={song.artwork} className={`lw-pop mt-3 aspect-square w-full max-w-48 rounded-2xl shadow-2xl ${battle.mine === key ? "ring-4 ring-white" : ""}`} /> : (
          <div className="mt-3 flex aspect-square w-full max-w-48 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-white/30 bg-black/20 p-2 text-xs text-white/70">
            {!seat && !battle.mySeat ? <button className={primary} onClick={() => run({ type: "battle.sit" })}>{t("battle.sit")}</button>
              : battle.locked[key] ? <><Lock className="h-5 w-5" />{t("battle.lockedIn")}</> : seat ? <span className="animate-pulse">{t("battle.choosing")}</span> : null}
          </div>
        )}
        {song && <>
          <p className="mt-2 w-full truncate text-base font-bold sm:text-lg">{song.title}</p>
          <p className="w-full truncate text-xs text-white/60">{song.artist}</p>
          <Waveform seed={`${song.title}${song.artist}`} className="mt-2 h-6 w-full max-w-40" />
        </>}
        {battle.phase === "vote" && <>
          <div className="mt-2 flex items-center gap-2">
            <p key={battle.votes[key]} className="lw-pop text-4xl font-black tabular-nums">{battle.votes[key]}</p>
            <span className="flex -space-x-1.5">{battle.voted[key].slice(0, 6).map((_, i) => <span key={i} className="lw-pop h-5 w-5 rounded-full bg-white/80 ring-2 ring-black/40" />)}</span>
          </div>
          {battle.canVote && <button className={`mt-2 ${chip(battle.mine === key)}`} onClick={() => run({ type: "battle.vote", side: key, round: battle.round })}>
            {t(battle.mine === key ? "battle.voted" : "battle.vote")}
          </button>}
        </>}
      </div>
    )
  }

  // Each half takes the colour of its seat.
  const split = "linear-gradient(100deg, #4c1d95 0%, #2e1065 49.7%, rgba(255,255,255,.55) 49.85%, #831843 50.15%, #3b0a2a 100%)"
  return (
    <div className="lw-in flex min-h-full flex-col px-2 py-3" style={{ background: split }}>
      <div className="flex flex-wrap justify-end gap-2">
        {battle.mySeat && <button className={chip(false)} disabled={busy} onClick={() => run({ type: "battle.leave" })}>{t("battle.leave")}</button>}
        <button className={chip(false)} disabled={busy} onClick={() => run({ type: "battle.end" })}>{t("battle.end")}</button>
      </div>
      <div className="mx-auto mt-2 flex max-w-full items-center gap-2 rounded-full bg-black/50 px-4 py-1.5 text-xs">
        <span className="shrink-0 text-white/60">{t("battle.round", { round: battle.round, rounds: battle.rounds })}</span>
        <span className="truncate font-semibold">{t(`battle.prompt.${battle.prompt}` as HubKey)}</span>
        {battle.matchPoint && <span className="shrink-0 rounded-full bg-amber-200 px-2 py-0.5 font-bold text-black">{t("battle.matchPoint")}</span>}
      </div>
      <div className="relative my-auto grid grid-cols-2 gap-1 py-4">
        {side("a")}{side("b")}
        {battle.phase === "vote" && <p className="absolute left-1/2 top-1/3 flex h-12 w-12 -translate-x-1/2 items-center justify-center rounded-full border-2 border-white/40 bg-black/70 text-lg font-bold tabular-nums">{Math.ceil(left / 1000)}</p>}
      </div>
      {battle.phase === "pick" && battle.mySeat && !battle.locked[battle.mySeat] && <SongSearch onPick={(track) => run({ type: "battle.pick", track })} />}
      {battle.phase === "vote" && !battle.canVote && <p className="mx-auto rounded-full bg-black/50 px-3 py-1 text-xs text-white/70">{t("battle.watching")}</p>}
    </div>
  )
}
