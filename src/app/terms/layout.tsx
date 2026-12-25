import type React from "react"
import { pageMeta } from "@/lib/site/meta"

export const generateMetadata = () => pageMeta("Terms of Service", "The terms you agree to when using lowest.")

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
