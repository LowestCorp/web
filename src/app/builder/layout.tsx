import type React from "react"
import { pageMeta } from "@/lib/site/meta"

export const generateMetadata = () => pageMeta("Embed Builder", "Build embeds and components for lowest with a live Discord preview.")

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
