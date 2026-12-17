import type React from "react"
import { pageMeta } from "@/lib/meta"

export const generateMetadata = () => pageMeta("Privacy Policy", "How lowest collects, uses and protects your data.")

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
