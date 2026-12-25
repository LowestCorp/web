import type React from "react"
import { pageMeta } from "@/lib/site/meta"

export const generateMetadata = () => pageMeta("FAQ", "Answers to the most common questions about lowest.")

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
