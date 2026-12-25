import type React from "react"
import { pageMeta } from "@/lib/site/meta"

export const generateMetadata = () => pageMeta("Donator Role", "Optional one-time perk for the lowest support server: $5 USD.")

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
