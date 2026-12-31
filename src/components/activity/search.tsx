"use client"

import { useEffect, useState } from "react"
import { Check, Heart, Plus, Search, X } from "lucide-react"
import type { ActivityApi } from "@/lib/activity/use-activity"
import type { Track } from "@/lib/activity/types"
import { fmtTime } from "@/lib/activity/state"
import { useMessages } from "@/components/site/locale"
import { activityMessages } from "@/lib/i18n/areas/activity"
import { hubMessages } from "@/lib/i18n/areas/activity-hub"
import { Cover, iconBtn, primary } from "./parts"
import { TrackMenu, type Release, useUi } from "./browse"
import { Uploads } from "./library"
import { useTracks } from "./views"

type Source = "catalog" | "spotify" | "upload"
type Category = "all" | "songs" | "artists" | "albums"
type Artist = { id: string; name: string; picture: string | null }

/** What the listener is playing on Spotify, read from their Discord status. */
function useSpotify(api: ActivityApi) {
  const [track, setTrack] = useState<Track | null>(null)
  const { load } = api
  useEffect(() => {
    let dead = false
    const poll = () => load<{ track: Track | null }>("spotify").then((r) => !dead && setTrack(r?.track ?? null))
    poll()
    const timer = setInterval(poll, 5000)
    return () => { dead = true; clearInterval(timer) }
  }, [load])
  return track
}

export function SearchDialog({ api, onClose }: { api: ActivityApi; onClose: () => void }) {
  const t = useMessages(activityMessages)
  const hub = useMessages(hubMessages)
  const ui = useUi()
  const [q, setQ] = useState("")
  const [source, setSource] = useState<Source>("catalog")
  const [category, setCategory] = useState<Category>("all")
  const [debounced, setDebounced] = useState("")
  const [artists, setArtists] = useState<Artist[]>([])
  const [albums, setAlbums] = useState<Release[]>([])
  const [at, setAt] = useState(0)
  const [added, setAdded] = useState<Set<string>>(new Set())
  const playing = useSpotify(api)

  useEffect(() => { const timer = setTimeout(() => setDebounced(q.trim()), 350); return () => clearTimeout(timer) }, [q])
  const link = /^https?:\/\/\S+$/i.test(q.trim())
  const term = !link && debounced.length >= 2 ? debounced : null
  const { tracks, loading } = useTracks(term ? `/api/activity/search?q=${encodeURIComponent(term)}` : null)

  useEffect(() => {
    setArtists([])
    setAlbums([])
    setAt(0)
    if (!term) return
    let dead = false
    const get = (type: string) => fetch(`/api/activity/search?type=${type}&q=${encodeURIComponent(term)}`).then((r) => r.json()).catch(() => ({}))
    get("artist").then((j) => !dead && setArtists(j.artists ?? []))
    get("album").then((j) => !dead && setAlbums(j.albums ?? []))
    return () => { dead = true }
  }, [term])

  const id = (track: Track) => track.url || track.title
  const add = (track: Track) => { api.enqueue(track); setAdded((s) => new Set(s).add(id(track))) }
  const songs = category === "all" || category === "songs" ? tracks.slice(0, category === "all" ? 8 : 40) : []

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault()
      setAt((v) => Math.max(0, Math.min(songs.length - 1, v + (e.key === "ArrowDown" ? 1 : -1))))
    } else if (e.key === "Enter") {
      e.preventDefault()
      if (link) { api.enqueue(q.trim()); setQ("") } else if (songs[at]) add(songs[at])
    }
  }

  const tab = (on: boolean) => `shrink-0 border-b-2 px-1 pb-1 text-xs font-semibold ${on ? "border-white text-white" : "border-transparent text-white/50 hover:text-white"}`
  const pill = (on: boolean) => `rounded-full px-3 py-1 text-xs font-semibold ${on ? "bg-white/20" : "text-white/60 hover:bg-white/10"}`
  const sources: [Source, string][] = [["catalog", hub("search.catalog")], ["spotify", hub("search.spotify")], ["upload", hub("upload.button")]]
  const categories: [Category, string][] = [["all", hub("search.all")], ["songs", hub("search.songs")], ["artists", hub("search.artists")], ["albums", hub("search.albums")]]

  const spotifyRow = playing && (
    <button onClick={() => add(playing)} className="flex w-full items-center gap-3 rounded-xl bg-white/5 p-2 text-left hover:bg-white/10">
      <Cover src={playing.artwork} className="h-11 w-11 shrink-0 rounded-lg" />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold">{hub("search.playingNow")}</span>
        <span className="block truncate text-xs text-white/60">{playing.title} · {playing.artist}</span>
      </span>
      {added.has(id(playing)) ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
    </button>
  )

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-3 pt-[max(3.5rem,10vh)] backdrop-blur-sm" onClick={onClose}>
      <div role="dialog" aria-modal aria-label={t("app.search")} onClick={(e) => e.stopPropagation()} className="lw-pop flex max-h-full w-full max-w-xl flex-col gap-2">
        <div className="flex items-center gap-2">
          <label className="flex min-w-0 flex-1 items-center gap-2 rounded-2xl border border-white/30 bg-[#15111d] px-4 py-3">
            <Search className="h-4 w-4 shrink-0 text-white/50" />
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onKey} placeholder={t("search.placeholder")} className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-white/40 sm:text-sm" />
            {q && <button aria-label={t("app.dismiss")} onClick={() => setQ("")}><X className="h-4 w-4 text-white/50" /></button>}
          </label>
          <button aria-label={hub("lib.close")} onClick={onClose} className="rounded-full bg-white/10 p-2.5 sm:hidden"><X className="h-4 w-4" /></button>
        </div>

        <div className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#15111d]/95">
          <div className="flex gap-1 overflow-x-auto p-2">
            {sources.map(([s, name]) => <button key={s} aria-pressed={source === s} className={`shrink-0 ${pill(source === s)}`} onClick={() => setSource(s)}>{name}</button>)}
          </div>
          {source === "catalog" && term && (
            <div className="flex gap-4 border-b border-white/10 px-3">
              {categories.map(([c, name]) => <button key={c} className={tab(category === c)} onClick={() => { setCategory(c); setAt(0) }}>{name}</button>)}
            </div>
          )}

          <div className="min-h-40 overflow-y-auto p-2">
            {source === "upload" ? <Uploads api={api} /> : source === "spotify" ? (
              spotifyRow || <p className="p-4 text-center text-sm text-white/50">{hub("search.spotifyNone")}</p>
            ) : link ? (
              <div className="p-4 text-center"><button className={primary} onClick={() => { api.enqueue(q.trim()); setQ("") }}>{t("search.addLink")}</button></div>
            ) : !term ? (
              <>{spotifyRow}<p className="p-6 text-center text-sm text-white/50">{hub("search.type")}</p></>
            ) : loading ? (
              <div aria-label={t("search.searching")}>{[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="mb-1 h-14 animate-pulse rounded-xl bg-white/5" />)}</div>
            ) : (
              <>
                {songs.map((track, i) => {
                  const liked = api.isLiked(track)
                  return (
                    <div key={track.url ?? i} onClick={() => add(track)} onMouseEnter={() => setAt(i)} className={`flex cursor-pointer items-center gap-3 rounded-xl p-2 ${at === i ? "bg-white/10" : ""}`}>
                      <Cover src={track.artwork} className="h-11 w-11 shrink-0 rounded-lg" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{track.title}</p>
                        <p className="truncate text-xs text-white/60">{track.artist}</p>
                      </div>
                      <span className="hidden text-xs tabular-nums text-white/50 min-[420px]:block">{track.length ? fmtTime(track.length) : ""}</span>
                      {api.mode === "discord" && (
                        <button aria-label={hub(liked ? "like.remove" : "like.add")} className={iconBtn} onClick={(e) => { e.stopPropagation(); api.like(track, !liked) }}>
                          <Heart className={`h-4 w-4 ${liked ? "fill-current" : ""}`} />
                        </button>
                      )}
                      {added.has(id(track)) ? <Check className="h-4 w-4 shrink-0 text-[var(--accent)] brightness-150" /> : <Plus className="h-4 w-4 shrink-0" />}
                      <TrackMenu api={api} track={track} />
                    </div>
                  )
                })}
                {(category === "all" || category === "artists") && artists.slice(0, category === "all" ? 3 : 20).map((a) => (
                  <button key={a.id} onClick={() => ui.open({ type: "artist", id: a.id, title: a.name, art: a.picture })} className="flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-white/10">
                    <Cover src={a.picture} className="h-11 w-11 shrink-0 rounded-full" />
                    <span className="min-w-0"><span className="block truncate text-sm font-medium">{a.name}</span><span className="block text-xs text-white/60">{hub("search.artist")}</span></span>
                  </button>
                ))}
                {(category === "all" || category === "albums") && albums.slice(0, category === "all" ? 3 : 20).map((a) => (
                  <button key={a.id} onClick={() => ui.open({ type: "album", id: a.id, title: a.title, sub: a.artist, art: a.art })} className="flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-white/10">
                    <Cover src={a.art} className="h-11 w-11 shrink-0 rounded-lg" />
                    <span className="min-w-0"><span className="block truncate text-sm font-medium">{a.title}</span><span className="block truncate text-xs text-white/60">{hub("search.albumBy", { name: a.artist })}</span></span>
                  </button>
                ))}
                {!tracks.length && !artists.length && !albums.length && <p className="p-4 text-center text-sm text-white/50">{t("search.noResults")}</p>}
              </>
            )}
          </div>
          <div className="hidden gap-4 border-t border-white/10 px-3 py-2 text-[11px] text-white/50 sm:flex">
            <span><kbd>↑↓</kbd> {hub("search.move")}</span><span><kbd>↵</kbd> {hub("menu.queue")}</span><span><kbd>Esc</kbd> {hub("lib.close")}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
