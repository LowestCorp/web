/** Interface sounds, synthesised here. On by default; iOS needs the context unlocked by a touch. */
export type Sound = "tap" | "open" | "close" | "toggle" | "toast" | "loading" | "copy"

let ctx: AudioContext | null = null
let on = true

export const setSounds = (value: boolean) => { on = value }

function context() {
  if (!ctx) {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (Ctor) ctx = new Ctor()
  }
  return ctx
}

/** Call once; the first touch resumes the context. */
export function unlockSounds() {
  const unlock = () => {
    const audio = context()
    if (!audio) return
    if (audio.state !== "running") audio.resume().catch(() => {})
    // A silent buffer inside the gesture is what wakes WebKit.
    const source = audio.createBufferSource()
    source.buffer = audio.createBuffer(1, 1, 22050)
    source.connect(audio.destination)
    source.start(0)
  }
  window.addEventListener("pointerdown", unlock, { capture: true })
  window.addEventListener("touchend", unlock, { capture: true })
  return () => {
    window.removeEventListener("pointerdown", unlock, { capture: true })
    window.removeEventListener("touchend", unlock, { capture: true })
  }
}

function tone(audio: AudioContext, from: number, to: number, start: number, length: number, gain: number, attack = 0.005) {
  const at = audio.currentTime + start
  const osc = audio.createOscillator()
  const amp = audio.createGain()
  osc.type = "sine"
  osc.frequency.setValueAtTime(from, at)
  osc.frequency.exponentialRampToValueAtTime(to, at + length)
  amp.gain.setValueAtTime(0.0001, at)
  amp.gain.exponentialRampToValueAtTime(gain, at + attack)
  amp.gain.exponentialRampToValueAtTime(0.0001, at + length)
  osc.connect(amp).connect(audio.destination)
  osc.start(at)
  osc.stop(at + length + 0.02)
}

const SOUNDS: Record<Sound, (a: AudioContext) => void> = {
  // A very short tick.
  tap: (a) => { tone(a, 440, 440, 0, 0.03, 0.09, 0.002); tone(a, 1320, 1320, 0, 0.012, 0.02, 0.001) },
  // Soft rising pair with the octave above, and its mirror when closing.
  open: (a) => { tone(a, 237, 250, 0, 0.45, 0.07, 0.09); tone(a, 474, 495, 0.06, 0.4, 0.045, 0.12) },
  close: (a) => { tone(a, 495, 474, 0, 0.22, 0.04, 0.02); tone(a, 260, 237, 0.05, 0.3, 0.07, 0.03) },
  toggle: (a) => { tone(a, 420, 420, 0, 0.06, 0.07); tone(a, 624, 624, 0.055, 0.09, 0.055) },
  copy: (a) => { tone(a, 528, 528, 0, 0.16, 0.07); tone(a, 1056, 1056, 0.04, 0.26, 0.035) },
  toast: (a) => { tone(a, 237, 237, 0, 0.7, 0.05, 0.25); tone(a, 463, 463, 0.18, 0.8, 0.05, 0.2) },
  loading: (a) => { tone(a, 248, 248, 0, 2.2, 0.05, 0.4); tone(a, 495, 495, 0.15, 1.9, 0.035, 0.5); tone(a, 560, 560, 1.4, 0.9, 0.035, 0.2) },
}

export function play(name: Sound) {
  if (!on) return
  try {
    const audio = context()
    if (audio && audio.state === "running") SOUNDS[name](audio)
  } catch {}
}
