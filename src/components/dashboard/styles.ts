import "./panel.css"

/** Surfaces and controls shared by the signed-in screens. */
export const panel = "ui-hairline rounded-3xl bg-gradient-to-b from-surface-raised to-[#0b0910]"
export const card = `${panel} p-5 sm:p-7`
export const tile = "rounded-2xl border border-line bg-white/[.025]"
export const empty = "rounded-3xl border border-dashed border-line-strong bg-white/[.015] p-10 text-center text-sm text-white/55"
export const skeleton = "ui-loop animate-pulse rounded-3xl bg-white/[.045]"
export const field = "w-full rounded-2xl border border-line bg-white/[.035] px-3.5 py-2.5 text-sm outline-none transition-colors [color-scheme:dark] placeholder:text-white/35 focus:border-brand-400 disabled:opacity-50 [&>option]:bg-[#14111d]"
export const btn = "ui-btn ui-btn-glass ui-btn-sm"
export const btnPrimary = "ui-btn ui-btn-primary ui-btn-sm"
export const btnDanger = `${btn} !text-rose-300`
export const heading = "ui-title font-display text-[26px] font-semibold tracking-[-0.025em] md:text-[32px]"
export const chip = (on: boolean) =>
  `shrink-0 rounded-full px-4 py-2 text-sm transition-colors ${on ? "bg-brand-500/25 text-brand-100 shadow-[inset_0_0_0_1px_rgba(196,181,253,0.3)]" : "bg-white/[.04] text-white/60 hover:bg-white/10 hover:text-white"}`
