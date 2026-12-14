import type React from "react"
import type { Metadata, Viewport } from "next"
import { Inter, Space_Grotesk, JetBrains_Mono } from "next/font/google"
import "./globals.css"
import { cn } from "@/lib/utils"
import { Toaster } from "@/components/ui/toaster"
import { Shell } from "@/components/site/shell"

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" })
const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-display", weight: ["500", "600", "700"] })
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" })

export const metadata: Metadata = {
  title: { default: "lowest", template: "%s · lowest" },
  description:
    "a free discord bot giving you the resources to create a powerful and versatile community at the tip of your fingers.",
  openGraph: {
    title: "lowest",
    description:
      "a free discord bot giving you the resources to create a powerful and versatile community at the tip of your fingers.",
    siteName: "lowest.pro",
    type: "website",
    images: ["/lowest.png"],
  },
  icons: { icon: "/favicon.ico", shortcut: "/favicon.ico", apple: "/lowest.png" },
}

export const viewport: Viewport = {
  themeColor: "#7c5cbf",
  width: "device-width",
  initialScale: 1,
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark">
      <head>
        <meta name="referrer" content="no-referrer" />
      </head>
      <body className={cn(inter.className, inter.variable, display.variable, mono.variable, "bg-[#07060b] text-white min-h-screen antialiased overflow-x-hidden")}>
        <Shell>{children}</Shell>
        <Toaster />
      </body>
    </html>
  )
}
