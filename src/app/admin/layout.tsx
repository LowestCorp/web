import type React from "react"
import { pageMeta } from "@/lib/site/meta"

export const generateMetadata = () => pageMeta("Admin")

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
