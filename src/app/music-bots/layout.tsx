import type React from "react"
import { pageMeta } from "@/lib/site/meta"

export const generateMetadata = () => pageMeta("Music bots", "Invite lowest 2, 3 and 4 to play music in more voice channels of your server.")

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
