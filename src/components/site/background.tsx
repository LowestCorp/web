import { Starfield } from "./starfield"

/**
 * Two backgrounds: the home has side glows and drifting stars over the first screen;
 * every other page gets a calm violet gradient that breathes slowly (no canvas).
 */
export function SiteBackground({ home }: { home: boolean }) {
  return home ? (
    <div aria-hidden className="bg-fade pointer-events-none absolute inset-x-0 top-0 -z-10 h-screen min-h-[640px] overflow-hidden [mask-image:linear-gradient(black_70%,transparent)]">
      <span className="bg-glow bg-glow-left" />
      <span className="bg-glow bg-glow-right" />
      <Starfield />
    </div>
  ) : (
    <div aria-hidden className="bg-fade pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-gradient-to-b from-[#110d1c] via-[#0a0810] to-[#07060b]">
      <span className="bg-glow bg-glow-top" />
      <span className="bg-glow bg-glow-corner" />
    </div>
  )
}
