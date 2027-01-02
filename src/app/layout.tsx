import { urls } from "@/lib/site/env"
import type React from "react"
import type { Metadata, Viewport } from "next"
import localFont from "next/font/local"
import "./globals.css"
import "./kit.css"
import "./ambient.css"
import { bootScript } from "@/components/kit/boot"
import { cn } from "@/lib/utils"
import { Toaster } from "@/components/ui/toaster"
import { Shell } from "@/components/site/shell"
import { SiteProvider } from "@/components/site/settings"
import { LocaleProvider } from "@/components/site/locale"
import { getSiteSettings } from "@/lib/site/settings"
import { pageMeta } from "@/lib/site/meta"

const inter = localFont({ src: "./fonts/inter-var.woff2", variable: "--font-sans", weight: "100 900", display: "swap" })
const display = localFont({
  src: [
    { path: "./fonts/space-grotesk-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/space-grotesk-600.woff2", weight: "600", style: "normal" },
    { path: "./fonts/space-grotesk-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-display",
  display: "swap",
})
const mono = localFont({ src: "./fonts/jetbrains-mono-var.woff2", variable: "--font-mono", weight: "100 800", display: "swap" })

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSiteSettings()
  return {
    ...(await pageMeta(null)),
    metadataBase: new URL(urls.site),
    icons: { icon: [{ url: s.logoUrl, type: "image/png" }], shortcut: s.logoUrl, apple: s.logoUrl },
  }
}

export const viewport: Viewport = {
  themeColor: "#7c5cbf",
  width: "device-width",
  initialScale: 1,
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const settings = await getSiteSettings()
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <meta name="referrer" content="no-referrer" />
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body className={cn(inter.className, inter.variable, display.variable, mono.variable, "bg-[#07060b] text-white min-h-screen antialiased overflow-x-hidden")}>
        <LocaleProvider>
          <SiteProvider value={settings}>
            <Shell>{children}</Shell>
          </SiteProvider>
          <Toaster />
        </LocaleProvider>
      </body>
    </html>
  )
}
