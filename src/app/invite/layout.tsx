import type React from "react"
import { pageMeta } from "@/lib/site/meta"

export const generateMetadata = () => pageMeta("Invite", "Add lowest to your Discord server in a few clicks.")

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
