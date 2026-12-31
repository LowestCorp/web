import type { Metadata } from "next"
import { verifyInfo } from "@/lib/dashboard/verify"
import { VerifyView } from "./view"

export const metadata: Metadata = { title: "Verification", robots: { index: false, follow: false } }
export const dynamic = "force-dynamic"

export default async function VerifyPage({ params, searchParams }: {
  params: Promise<{ guildId: string }>
  searchParams: Promise<{ status?: string; error?: string }>
}) {
  const { guildId } = await params
  const { status, error } = await searchParams
  return <VerifyView guildId={guildId} info={await verifyInfo(guildId)} status={error ? "error" : status} />
}
