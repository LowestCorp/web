import type React from "react"
import { pageMeta } from "@/lib/site/meta"

export const generateMetadata = () => pageMeta("Status", "Check lowest's status and find your server's shard.")

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
