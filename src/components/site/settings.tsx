"use client"

import { createContext, Fragment, useContext, useState } from "react"
import { cn } from "@/lib/utils"
import { DEFAULT_SETTINGS, SiteSettings } from "@/lib/site-settings"

const Ctx = createContext<SiteSettings>(DEFAULT_SETTINGS)

export function SiteProvider({ value, children }: { value: SiteSettings; children: React.ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useSite = () => useContext(Ctx)

/** Logo del bot (sale del avatar actual; se cambia en /admin). */
export function Logo({ size = 32, className, settings }: { size?: number; className?: string; settings?: SiteSettings }) {
  const ctx = useSite()
  const s = settings ?? ctx
  const [broken, setBroken] = useState(false)
  // La forma solo aplica a imágenes con fondo (avatar o imagen propia).
  const shape = s.logo.source === "clean" ? "none" : s.logo.shape
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={broken ? "/lowest.png" : s.logoUrl}
      alt={s.name}
      width={size}
      height={size}
      onError={() => setBroken(true)}
      className={cn("shrink-0 object-contain", shape === "circle" && "rounded-full", shape === "rounded" && "rounded-[22%]", className)}
      style={{ width: size, height: size }}
    />
  )
}

/** Texto con *palabras* en degradado y saltos de línea. */
export function Fancy({ text }: { text: string }) {
  return (
    <>
      {text.split("\n").map((line, i) => (
        <Fragment key={i}>
          {i > 0 && <br />}
          {line.split(/(\*[^*]+\*)/g).map((part, j) =>
            /^\*[^*]+\*$/.test(part) ? (
              <span key={j} className="text-gradient">
                {part.slice(1, -1)}
              </span>
            ) : (
              <Fragment key={j}>{part}</Fragment>
            ),
          )}
        </Fragment>
      ))}
    </>
  )
}

/** Avatar del bot tal como se ve en Discord (círculo, con fondo). */
export function BotAvatar({ size = 40, className }: { size?: number; className?: string }) {
  const s = useSite()
  const [broken, setBroken] = useState(false)
  const src = broken ? "/lowest.png" : s.logo.source === "custom" ? s.logoUrl : "/api/lowest/logo.png?variant=avatar"
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      width={size}
      height={size}
      onError={() => setBroken(true)}
      className={cn("shrink-0 rounded-full bg-[#1a0b2e] object-cover", className)}
      style={{ width: size, height: size }}
    />
  )
}
