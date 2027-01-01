"use client"

import { useEffect, useState } from "react"
import { CUT_MASK, CutLine, GROOVES, Mark, RING_MASK, SHEEN, VinylLogo } from "./art"
import { play } from "@/lib/activity/sounds"

export const Logo = ({ className = "h-5 w-5" }: { className?: string }) => <Mark className={className} />

/** Keyframes shared by the player. Everything animates transform or opacity only. */
export const Motion = () => (
  <style>{`
    @keyframes lw-in { from { opacity: 0; transform: translate3d(0,8px,0) } to { opacity: 1; transform: none } }
    @keyframes lw-pop { from { opacity: 0; transform: scale(.94) } to { opacity: 1; transform: none } }
    @keyframes lw-spin { to { transform: rotate(360deg) } }
    @keyframes lw-float { 0%,100% { transform: translate3d(0,-3px,0) rotateX(6deg) rotateY(-22deg) } 50% { transform: translate3d(0,4px,0) rotateX(-4deg) rotateY(22deg) } }
    @keyframes lw-drop { to { transform: translate3d(0,120vh,0) rotate(24deg) } }
    @keyframes lw-rise { to { transform: translate3d(0,-6%,0) scale(.92) } }
    @keyframes lw-fade { from { opacity: 0 } to { opacity: 1 } }
    .lw-in { animation: lw-in .28s cubic-bezier(.2,.8,.2,1) both }
    .lw-pop { animation: lw-pop .2s cubic-bezier(.2,.9,.3,1.2) both }
    .lw-fade { animation: lw-fade .35s ease both }
    .lw-spin { animation: lw-spin 2.4s linear infinite }
    @keyframes lw-trace { from { stroke-dashoffset: 1 } to { stroke-dashoffset: 0 } }
    @keyframes lw-cut { to { transform: translate3d(-6%,92vh,0) rotate(34deg) scale(1.1) } }
    @keyframes lw-hop { 0% { transform: none } 32% { transform: translate3d(0,-6%,0) } 62% { transform: translate3d(0,1.5%,0) } 82% { transform: translate3d(0,-1.5%,0) } 100% { transform: none } }
    @keyframes lw-shade { 0% { opacity: 0; transform: scale(1.1) } 32% { opacity: .65; transform: scale(.8) } 62% { opacity: 1; transform: scale(1.05) } 100% { opacity: .9; transform: none } }
    @keyframes lw-land { from { transform: rotate(-70deg) } to { transform: none } }
    .lw-trace { stroke-dasharray: 1; animation: lw-trace .22s linear both }
    .lw-cut { animation: lw-cut .46s cubic-bezier(.45,0,.85,.5) forwards }
    .lw-hop { animation: lw-hop .5s ease-out both }
    .lw-shade { animation: lw-shade .5s ease-out both }
    .lw-land { animation: lw-land 1.2s cubic-bezier(.2,.6,.3,1) both }
    .lw-float { animation: lw-float 5.5s ease-in-out infinite }
    @keyframes lw-bob { 50% { transform: translate3d(0,-3px,0) scale(1.03) } }
    @keyframes lw-sway { 0%,100% { transform: rotate(-3deg) } 50% { transform: rotate(3deg) } }
    @keyframes lw-sheet { from { transform: translate3d(0,100%,0) } }
    .lw-bob { animation: lw-bob 3.2s ease-in-out infinite }
    .lw-sway { animation: lw-sway 4.5s ease-in-out infinite; transform-origin: 50% 0 }
    .lw-sheet { animation: lw-sheet .34s cubic-bezier(.22,.9,.28,1) both }
    .lw-root { --top: var(--discord-safe-area-inset-top, env(safe-area-inset-top, 0px)); --bottom: var(--discord-safe-area-inset-bottom, env(safe-area-inset-bottom, 0px)) }
    /* Discord's phone header sits over the Activity; never let content go under it. */
    @media (orientation: portrait) {
      .lw-root[data-mobile="ios"] { --top: max(var(--discord-safe-area-inset-top, 0px), calc(env(safe-area-inset-top, 0px) + 3.25rem), 6rem) }
      .lw-root[data-mobile="android"] { --top: max(var(--discord-safe-area-inset-top, 0px), calc(env(safe-area-inset-top, 0px) + 3.25rem), 4.5rem) }
    }
    [data-activity] button.lw-press:active:not(:disabled) { transform: scale(.97) }
    .lw-drop { animation: lw-drop .55s cubic-bezier(.5,0,.9,.4) forwards }
    .lw-rise { animation: lw-rise .5s cubic-bezier(.3,.8,.3,1) forwards }
    /* Named classes only: a universal selector here would restyle a whole window on every switch. */
    [data-paused] :is(.lw-float, .lw-bob, .lw-sway, .lw-spin) { animation-play-state: paused }
    [data-activity] button { -webkit-tap-highlight-color: transparent; touch-action: manipulation }
    [data-activity] button:active:not(:disabled) { transform: scale(.95) }
    [data-activity] button { transition: transform .12s ease, background-color .15s ease, opacity .15s ease, color .15s ease }
    [data-activity] ::-webkit-scrollbar { display: none }
    .lw-dock-item { position: relative; display: block; transform-origin: 50% 100%; transition: transform .22s cubic-bezier(.3,1.4,.4,1) }
    .lw-tip { position: absolute; bottom: calc(100% + 10px); left: 50%; translate: -50% 4px; white-space: nowrap; pointer-events: none; opacity: 0; border-radius: 999px; padding: 4px 12px; font-size: 13px; font-weight: 500; background: rgba(12,10,18,.88); transition: opacity .15s ease, translate .15s ease }
    .lw-dock-item:has(:focus-visible) .lw-tip { opacity: 1; translate: -50% 0 }
    @media (hover: hover) and (pointer: fine) {
      .lw-dock-item:hover { transform: translate3d(0,-7px,0) scale(1.18); z-index: 1 }
      .lw-dock-item:hover + .lw-dock-item, .lw-dock-item:has(+ .lw-dock-item:hover) { transform: translate3d(0,-2px,0) scale(1.07) }
      .lw-dock-item:hover .lw-tip { opacity: 1; translate: -50% 0 }
    }
    @media (prefers-reduced-motion: reduce) { [data-activity] *, .lw-in, .lw-pop, .lw-spin, .lw-float, .lw-bob, .lw-sway, .lw-sheet { animation: none !important; transition: none !important } }
  `}</style>
)

/** The white mark while it loads; for the player, a record is then cut to its shape. */
export function Loading({ onDone, ready, music }: { onDone: (fade?: boolean) => void; ready: boolean; music: boolean }) {
  // 0 mark, 1 record, 2 score line, 3 cut, 4 hop, 5 finished.
  const [step, setStep] = useState(0)
  // Long enough to be seen even when everything is already cached.
  const [seen, setSeen] = useState(false)
  useEffect(() => { const timer = setTimeout(() => setSeen(true), 900); return () => clearTimeout(timer) }, [])
  const record = seen && ready && music
  useEffect(() => {
    if (!record) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const times = reduced ? [[0, 5]] : [[0, 1], [1160, 2], [1380, 3], [1700, 4], [2220, 5]]
    const timers = times.map(([at, s]) => setTimeout(() => setStep(s), at))
    play("loading")
    return () => timers.forEach(clearTimeout)
  }, [record])
  useEffect(() => {
    if (seen && ready && !music) onDone(true)
    else if (step >= 5) onDone()
  }, [seen, ready, music, step, onDone])
  const disc = (mask?: React.CSSProperties) => (
    <span className="absolute inset-0 overflow-hidden" style={mask ?? { borderRadius: "50%" }}>
      <span className="absolute inset-0" style={{ background: GROOVES }} />
      <span className="lw-land absolute inset-0 rounded-full" style={{ background: SHEEN }} />
    </span>
  )
  const hole = <span className="absolute inset-0 m-auto h-[2.4%] w-[2.4%] rounded-full bg-[#745a9f]" />
  return (
    <div role="status" aria-label="Loading" className="relative h-full w-full overflow-hidden bg-[#0e0d10]">
      {step === 0 && <Logo className="lw-pop absolute left-1/2 top-1/2 -ml-11 -mt-11 h-[5.5rem] w-[5.5rem] text-white" />}
      {step > 0 && (
        <div className="absolute inset-0" style={{ background: "radial-gradient(85% 45% at 50% 30%, #8d70bd 0%, rgba(112,84,158,.7) 30%, rgba(112,84,158,0) 100%), linear-gradient(180deg, #2c1c47 0%, #463067 50%, #1b1030 100%)" }}>
          <div className="absolute left-1/2 top-[52%] aspect-square w-[min(81vw,62vh,22rem)] -translate-x-1/2 -translate-y-1/2">
            <span aria-hidden className={`absolute -bottom-[6%] left-[10%] right-[10%] h-[9%] ${step >= 3 ? "opacity-0 transition-opacity duration-300" : ""}`} style={{ background: "radial-gradient(closest-side, rgba(28,12,48,.55), transparent)" }} />
            {step >= 3 && <span aria-hidden className="lw-shade absolute bottom-[14%] left-[20%] right-[20%] h-[8%]" style={{ background: "radial-gradient(closest-side, rgba(28,12,48,.55), transparent)" }} />}
            {step < 3 && <>{disc()}{step === 2 && <CutLine />}{hole}</>}
            {step >= 3 && <>
              <div className="lw-cut absolute inset-0">{disc(RING_MASK)}</div>
              <div className={`absolute inset-0 ${step >= 4 ? "lw-hop" : ""}`}>{disc(CUT_MASK)}{hole}</div>
            </>}
          </div>
        </div>
      )}
    </div>
  )
}

/** Centre screen with the 3D mark: join voice, unavailable, denied. */
export function Splash({ title, text, action, onAction }: { title: string; text: string; action: string; onAction: () => void }) {
  return (
    <div className="lw-in flex min-h-full w-full flex-col items-center justify-center gap-5 px-6 py-8 text-center md:flex-row md:gap-12 md:text-left">
      <VinylLogo float className="h-56 w-72 max-w-[80vw] md:h-52 md:w-64" />
      <div role="status" className="md:max-w-sm">
        <h1 className="text-[22px] font-bold md:text-3xl">{title}</h1>
        <p className="mt-3 text-[15px] text-white/75">{text}</p>
        <button onClick={onAction} className="mt-5 h-12 rounded-full bg-white/15 px-6 text-[15px] font-semibold hover:bg-white/25">{action}</button>
      </div>
    </div>
  )
}
