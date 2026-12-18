"use client"

import Link from "next/link"
import { useStatus } from "@/lib/api/live"
import { Counter } from "@/components/home/counter"

export default function Dashboard() {
  const { data, error } = useStatus()
  return <section className="mx-auto max-w-5xl px-5 py-16">
    <div className="flex items-center gap-3">
      <h1 className="font-display text-4xl font-semibold">Dashboard</h1>
      <span className="rounded-full bg-brand-400/15 px-3 py-1 text-xs text-brand-200">Beta</span>
    </div>
    <p className="my-5 text-sm text-white/60" role="status">{error ? "Live data unavailable. Retrying…" : !data ? "Connecting…" :
      `${data.shardsOnline}/${data.totalShards} shards online · ${data.latency} ms average latency`}</p>
    <div className="grid gap-4 sm:grid-cols-3">
      {(["servers", "users", "commands"] as const).map(key => <div key={key} className="rounded-2xl border border-white/10 bg-white/[.03] p-6">
        <p className="mb-3 text-sm capitalize text-white/60">{key}</p>
        <div className="font-display text-3xl tabular-nums">{data ? <Counter value={data[key]} /> : "—"}</div>
      </div>)}
    </div>
    <h2 className="mb-4 mt-10 font-display text-xl">Quick links</h2>
    <div className="grid gap-3 sm:grid-cols-2">
      {Object.entries({builder:"Build a message", commands:"Find a command", status:"Inspect shards", changelog:"Read updates"}).map(([path,label]) =>
        <Link key={path} href={`/${path}`} className="flex justify-between rounded-xl border border-white/10 px-5 py-4 transition hover:border-brand-300/50 hover:bg-brand-400/10">{label}<span aria-hidden>→</span></Link>)}
    </div>
  </section>
}
