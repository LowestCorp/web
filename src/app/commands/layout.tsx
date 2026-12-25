import type React from "react"
import { pageMeta } from "@/lib/site/meta"

export const generateMetadata = () => pageMeta("Commands", "Browse every command lowest has to offer, with usage, aliases and permissions.")

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
