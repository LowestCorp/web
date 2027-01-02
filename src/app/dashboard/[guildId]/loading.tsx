export default function Loading() {
  return (
    <div className="flex min-h-[100svh] bg-ground">
      <aside className="hidden w-[250px] shrink-0 border-r border-line bg-surface p-4 lg:block">
        <div className="h-7 w-32 ui-loop animate-pulse rounded-lg bg-white/[.06]" />
        <div className="mt-5 h-[60px] ui-loop animate-pulse rounded-xl bg-white/[.04]" />
        <div className="mt-6 space-y-2">
          {Array.from({ length: 9 }, (_, i) => <div key={i} className="h-8 ui-loop animate-pulse rounded-lg bg-white/[.03]" />)}
        </div>
      </aside>
      <div className="flex-1">
        <div className="h-14 border-b border-line" />
        <div className="mx-auto max-w-[1400px] space-y-4 px-4 py-8 sm:px-8 lg:px-12">
          <div className="h-10 w-72 ui-loop animate-pulse rounded-lg bg-white/[.05]" />
          <div className="h-[330px] ui-loop animate-pulse rounded-3xl bg-white/[.04]" />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map(i => <div key={i} className="h-[150px] ui-loop animate-pulse rounded-3xl bg-white/[.04]" />)}
          </div>
        </div>
      </div>
    </div>
  )
}
