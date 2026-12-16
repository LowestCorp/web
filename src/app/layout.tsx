import type React from "react"
import type { Metadata, Viewport } from "next"
import { Inter, Space_Grotesk, JetBrains_Mono } from "next/font/google"
import "./globals.css"
import { cn } from "@/lib/utils"
import { Toaster } from "@/components/ui/toaster"
import { Shell } from "@/components/site/shell"
import { SiteProvider } from "@/components/site/settings"
import { getSiteSettings } from "@/lib/site-settings"

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" })
const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-display", weight: ["500", "600", "700"] })
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" })

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSiteSettings()
  return {
    title: { default: s.name, template: `%s · ${s.name}` },
    description: s.description,
    openGraph: { title: s.name, description: s.description, siteName: "lowest.pro", type: "website", images: [s.logoUrl] },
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
    <html lang="en" className="dark">
      <head>
        <meta name="referrer" content="no-referrer" />
      </head>
      <body className={cn(inter.className, inter.variable, display.variable, mono.variable, "bg-[#07060b] text-white min-h-screen antialiased overflow-x-hidden")}>
        <SiteProvider value={settings}>
          <Shell>{children}</Shell>
        </SiteProvider>
        <Toaster />
      </body>
    </html>
  )
}
