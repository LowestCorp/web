import type { Metadata } from "next"
import { ApiHome } from "@/components/api/home"

export const metadata: Metadata = {
  title: "API",
  description: "The public lowest API: live bot status and ticket transcripts.",
}

export default function Page() {
  return <ApiHome />
}
