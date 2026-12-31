/* eslint-disable @next/next/no-img-element */

export const Logo = ({ className = "h-5 w-5" }: { className?: string }) => <img src="/lowest.png" alt="" draggable={false} className={`object-contain ${className}`} />

/** Keyframes shared by the player. */
export const Motion = () => (
  <style>{`
    @keyframes lw-in { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: none } }
    @keyframes lw-pop { from { opacity: 0; transform: scale(.96) } to { opacity: 1; transform: none } }
    @keyframes lw-spin { to { transform: rotate(360deg) } }
    .lw-in { animation: lw-in .28s ease both }
    .lw-pop { animation: lw-pop .18s ease both }
    .lw-spin { animation: lw-spin 2.4s linear infinite }
    @media (prefers-reduced-motion: reduce) { .lw-in, .lw-pop, .lw-spin { animation: none } }
  `}</style>
)

/** Loading: a spinning record with the lowest mark on it. */
export function Vinyl() {
  return (
    <div aria-hidden className="relative mx-auto h-56 w-56 sm:h-64 sm:w-64">
      <div className="lw-spin absolute inset-0 rounded-full shadow-2xl"
        style={{ background: "conic-gradient(from 0deg, transparent 0 8%, rgba(255,255,255,.12) 12%, transparent 18% 55%, rgba(255,255,255,.08) 62%, transparent 70%), repeating-radial-gradient(circle, #121016 0 2px, #1b1822 2px 4px)" }} />
      <Logo className="absolute inset-0 m-auto h-32 w-32 drop-shadow-2xl sm:h-36 sm:w-36" />
      <span className="absolute inset-0 m-auto h-2.5 w-2.5 rounded-full bg-white" />
    </div>
  )
}

export function Unavailable({ title, text, action, onRetry }: { title: string; text: string; action: string; onRetry: () => void }) {
  return (
    <div className="lw-in flex flex-col items-center gap-6 text-center sm:flex-row sm:gap-10 sm:text-left">
      <Logo className="h-32 w-32 drop-shadow-2xl sm:h-40 sm:w-40" />
      <div role="alert">
        <h1 className="text-3xl font-bold">{title}</h1>
        <p className="mt-2 max-w-sm text-sm text-white/70">{text}</p>
        <button onClick={onRetry} className="mt-4 rounded-full bg-white/15 px-5 py-2 text-sm font-semibold hover:bg-white/25">{action}</button>
      </div>
    </div>
  )
}
