import type React from "react"
import { pageMeta } from "@/lib/meta"

export const generateMetadata = () => pageMeta("Admin")

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
