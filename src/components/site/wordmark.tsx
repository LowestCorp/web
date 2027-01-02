"use client"

import { useEffect, useRef, useState } from "react"
import { useMessages } from "@/components/site/locale"
import { chromeMessages } from "@/lib/i18n/areas/chrome"
import { Scene } from "@/components/kit/scene"

// Public commands only, as listed on /commands.
const COMMANDS =
  ",ban ,kick ,jail ,warn ,play ,queue ,skip ,nowplaying ,antinuke ,antiraid ,voicemaster ,starboard ,snipe ,avatar ,lastfm ,spotify ,tickets ,autoresponder ,filter ,fakepermissions ,logs ,levels ,reactionrole ,boosterrole ,welcome ,purge ,lock ,lyrics ,shuffle ,roblox ,youtube ,soundcloud ,tts ,ocr ,translate ,embed ,confess ,afk ,weather ,poll ,marry ,blackjack ,daily ,balance ,serverinfo ,ping ,botinfo "

const W = 1200
const H = Math.round(W / 3.4)

/** The word drawn with command names: rendered once on a canvas when it comes near. */
function draw(canvas: HTMLCanvasElement) {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
  canvas.width = W * dpr
  canvas.height = H * dpr
  const ctx = canvas.getContext("2d")!
  ctx.scale(dpr, dpr)

  const family = getComputedStyle(document.body).getPropertyValue("--font-display") || "sans-serif"
  const mono = getComputedStyle(document.body).getPropertyValue("--font-mono") || "monospace"
  const mask = document.createElement("canvas")
  mask.width = W
  mask.height = H
  const m = mask.getContext("2d", { willReadFrequently: true })!
  m.font = `700 100px ${family}`
  const size = (100 * (W * 0.98)) / m.measureText("lowest").width
  m.font = `700 ${size}px ${family}`
  m.textAlign = "center"
  const box = m.measureText("lowest")
  m.fillText("lowest", W / 2, (H + box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2)
  const pixels = m.getImageData(0, 0, W, H).data

  const cw = 6.2
  const ch = 10
  ctx.font = `600 10px ${mono}`
  ctx.textBaseline = "top"
  let n = 0
  for (let y = 0; y < H; y += ch) {
    ctx.fillStyle = `hsl(258 75% ${86 - (y / H) * 30}%)`
    for (let x = 0; x < W; x += cw) {
      const i = (Math.min(H - 1, Math.round(y + ch / 2)) * W + Math.min(W - 1, Math.round(x + cw / 2))) * 4 + 3
      if (pixels[i] > 110) ctx.fillText(COMMANDS[n++ % COMMANDS.length], x, y)
    }
    n += 7
  }
}

export function Wordmark() {
  const m = useMessages(chromeMessages)
  const root = useRef<HTMLDivElement>(null)
  const base = useRef<HTMLCanvasElement>(null)
  const light = useRef<HTMLCanvasElement>(null)
  const [near, setNear] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        setNear(true)
        observer.disconnect()
      },
      { rootMargin: "300px" },
    )
    observer.observe(root.current!)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!near) return
    let alive = true
    document.fonts.ready.then(() => {
      if (!alive) return
      draw(base.current!)
      // The sweeping copy is skipped in lite mode.
      if (document.documentElement.hasAttribute("data-lite")) return
      const copy = light.current!
      copy.width = base.current!.width
      copy.height = base.current!.height
      copy.getContext("2d")!.drawImage(base.current!, 0, 0)
    })
    return () => {
      alive = false
    }
  }, [near])

  return (
    <div ref={root} role="img" aria-label={m("wordmark")}>
      <Scene className="ui-wordmark">
        <canvas ref={base} />
        <div className="ui-wordmark-beam ui-fx" aria-hidden>
          <canvas ref={light} />
        </div>
      </Scene>
    </div>
  )
}
