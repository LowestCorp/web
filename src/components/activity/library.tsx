"use client"

import { useEffect, useState } from "react"
import { Heart, Plus, Trash2, Upload as UploadIcon, X } from "lucide-react"
import type { ActivityApi } from "@/lib/activity/use-activity"
import type { Track } from "@/lib/activity/types"
import { useMessages } from "@/components/site/locale"
import { hubMessages } from "@/lib/i18n/areas/activity-hub"
import { Cover, TrackRow, chip, iconBtn, primary, field } from "./parts"
import { Logo } from "./brand"

export const LIKED = "liked songs"

/** Checklist of playlists for one song. */
export function SaveMenu({ api, track, onClose }: { api: ActivityApi; track: Track; onClose: () => void }) {
  const t = useMessages(hubMessages)
  const [name, setName] = useState("")
  const [done, setDone] = useState<string | null>(null)
  const add = async (list: string) => {
    if (await api.act({ type: "pl.add", name: list, track })) { setDone(list); api.reloadLibrary() }
  }
  return (
    <div className="space-y-2 text-sm">
      <p className="font-semibold">{t("lib.saveTo")}</p>
      <div className="max-h-40 overflow-y-auto">
        {api.library?.playlists.map((p) => (
          <button key={p.name} onClick={() => add(p.name)} className="block w-full truncate rounded-lg px-2 py-1.5 text-left hover:bg-white/10">{p.name}</button>
        ))}
      </div>
      <form className="flex gap-2" onSubmit={async (e) => {
        e.preventDefault()
        if (name.trim() && await api.act({ type: "pl.create", name })) { await add(name); setName("") }
      }}>
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={32} placeholder={t("lib.new")} className={field} />
        <button aria-label={t("lib.create")} className={iconBtn}><Plus className="h-4 w-4" /></button>
      </form>
      {done && <p role="status" className="text-xs text-white/60">{t("lib.added", { name: done })}</p>}
      <button onClick={onClose} className="text-xs underline">{t("lib.close")}</button>
    </div>
  )
}

function Card({ title, sub, art, onClick, icon }: { title: string; sub: string; art?: string | null; onClick: () => void; icon?: React.ReactNode }) {
  return (
    <button onClick={onClick} className="min-w-0 rounded-xl p-2 text-left transition hover:bg-white/10">
      {icon
        ? <div className="flex aspect-square w-full items-center justify-center rounded-lg bg-[var(--accent)]">{icon}</div>
        : <Cover src={art} className="aspect-square w-full rounded-lg" />}
      <p className="mt-2 truncate text-sm font-medium">{title}</p>
      <p className="truncate text-xs text-white/50">{sub}</p>
    </button>
  )
}

function Songs({ api, name, onClose }: { api: ActivityApi; name: string; onClose: () => void }) {
  const t = useMessages(hubMessages)
  const liked = name === LIKED
  const tracks = liked ? api.library?.liked ?? [] : api.library?.playlists.find((p) => p.name === name)?.tracks ?? []
  const [picked, setPicked] = useState<number[]>([])
  const [confirm, setConfirm] = useState(false)
  useEffect(() => setPicked([]), [tracks.length])
  const queue = (extra: Record<string, unknown>) => api.act({ type: "pl.queue", name, ...extra })
  return (
    <div>
      <div className="flex items-center gap-2">
        <h2 className="min-w-0 flex-1 truncate text-xl font-bold">{liked ? t("lib.liked") : name}</h2>
        <button onClick={onClose} aria-label={t("lib.close")} className={iconBtn}><X className="h-4 w-4" /></button>
      </div>
      {tracks.length === 0 && <p className="mt-3 text-sm text-white/50">{t("lib.empty")}</p>}
      {tracks.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {picked.length === 0 ? <>
            <button className={primary} onClick={() => queue({})}>{t("lib.playAll")}</button>
            <button className={chip(false)} onClick={() => queue({ shuffle: true })}>{t("lib.shuffle")}</button>
          </> : <>
            <button className={primary} onClick={() => queue({ indexes: picked })}>{t("lib.addSelected", { count: picked.length })}</button>
            <button className={chip(false)} onClick={() => queue({ indexes: picked, position: "next" })}>{t("lib.playNext", { count: picked.length })}</button>
          </>}
        </div>
      )}
      <div className="mt-2">
        {tracks.map((track, i) => (
          <TrackRow key={`${track.url ?? track.title}-${i}`} t={track}
            onClick={() => setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]))}
            right={<>
              <input type="checkbox" readOnly checked={picked.includes(i)} className="accent-[var(--accent)]" />
              <button aria-label={t(liked ? "like.remove" : "lib.remove")} title={t(liked ? "like.remove" : "lib.remove")} className={iconBtn}
                onClick={async (e) => {
                  e.stopPropagation()
                  if (liked) api.like(track, false)
                  else if (await api.act({ type: "pl.removeTrack", name, index: i })) api.reloadLibrary()
                }}>
                {liked ? <Heart className="h-4 w-4 fill-current" /> : <Trash2 className="h-4 w-4" />}
              </button>
            </>} />
        ))}
      </div>
      {!liked && (
        <button className="mt-4 text-xs text-white/60 underline" onClick={async () => {
          if (!confirm) return setConfirm(true)
          if (await api.act({ type: "pl.delete", name })) { api.reloadLibrary(); onClose() }
        }}>{t(confirm ? "lib.confirmDelete" : "lib.delete")}</button>
      )}
    </div>
  )
}

export function Uploads({ api }: { api: ActivityApi }) {
  const t = useMessages(hubMessages)
  const [progress, setProgress] = useState<number | null>(null)
  return (
    <section className="mt-6">
      <h2 className="mb-1 text-lg font-semibold">{t("upload.title")}</h2>
      <p className="mb-2 text-xs text-white/50">{t("upload.text")}</p>
      <label className={`inline-flex cursor-pointer items-center gap-2 ${chip(false)}`}>
        <UploadIcon className="h-4 w-4" />
        {progress === null ? t("upload.button") : t("upload.progress", { percent: Math.round(progress * 100) })}
        <input type="file" accept=".mp3,.ogg,.opus,.flac,.wav,.m4a,.aac,.webm,audio/*" className="sr-only" disabled={progress !== null}
          onChange={async (e) => {
            const file = e.target.files?.[0]
            e.target.value = ""
            if (!file) return
            setProgress(0)
            await api.upload(file, setProgress)
            setProgress(null)
          }} />
      </label>
      {api.library?.uploads.map((u) => (
        <TrackRow key={u.id} t={{ title: u.title, artist: "", length: u.length }}
          onClick={() => api.act({ type: "upload.queue", id: u.id })}
          right={<button aria-label={t("upload.delete")} className={iconBtn} onClick={async (e) => {
            e.stopPropagation()
            if (await api.act({ type: "upload.delete", id: u.id })) api.reloadLibrary()
          }}><Trash2 className="h-4 w-4" /></button>} />
      ))}
    </section>
  )
}

export function LibraryView({ api }: { api: ActivityApi }) {
  const t = useMessages(hubMessages)
  const [open, setOpen] = useState<string | null>(null)
  const [name, setName] = useState("")
  const [url, setUrl] = useState("")
  const [busy, setBusy] = useState(false)
  const { reloadLibrary } = api
  useEffect(() => { reloadLibrary() }, [reloadLibrary])
  if (api.mode === "demo") return <p className="p-6 text-sm text-white/60">{t("discordOnly")}</p>
  const lib = api.library
  return (
    <div className="mx-auto max-w-4xl px-4 py-5 sm:px-6">
      {open ? <Songs api={api} name={open} onClose={() => setOpen(null)} /> : <>
        {lib && !lib.liked.length && !lib.playlists.length && (
          <div className="lw-in py-8 text-center">
            <Logo className="mx-auto h-12 w-12" />
            <p className="mt-3 text-3xl font-bold">{t("lib.keep")}</p>
            <p className="mx-auto mt-1 max-w-sm text-sm text-white/60">{t("lib.keepText")}</p>
          </div>
        )}
        <div className="grid grid-cols-3 gap-1 sm:grid-cols-5">
          <Card title={t("lib.liked")} sub={t("lib.songs", { count: lib?.liked.length ?? 0 })} onClick={() => setOpen(LIKED)} icon={<Heart className="h-8 w-8 fill-current" />} />
          {lib?.playlists.map((p) => <Card key={p.name} title={p.name} sub={t("lib.songs", { count: p.tracks.length })} art={p.tracks.find((x) => x.artwork)?.artwork} onClick={() => setOpen(p.name)} />)}
        </div>
        <form className="mt-5 flex max-w-md gap-2" onSubmit={async (e) => {
          e.preventDefault()
          if (name.trim() && await api.act({ type: "pl.create", name })) { setName(""); reloadLibrary() }
        }}>
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={32} placeholder={t("lib.name")} className={field} />
          <button className={primary}>{t("lib.create")}</button>
        </form>
        <section className="mt-6 max-w-xl">
          <h2 className="mb-1 text-lg font-semibold">{t("lib.import")}</h2>
          <p className="mb-2 text-xs text-white/50">{t("lib.importText")}</p>
          <form className="flex gap-2" onSubmit={async (e) => {
            e.preventDefault()
            if (!url.trim() || busy) return
            setBusy(true)
            const res = await api.act({ type: "pl.import", url })
            setBusy(false)
            if (res) { setUrl(""); reloadLibrary() }
          }}>
            <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder={t("lib.link")} className={field} />
            <button disabled={busy} className={`${primary} disabled:opacity-40`}>{t("lib.import")}</button>
          </form>
        </section>
        <Uploads api={api} />
      </>}
    </div>
  )
}
