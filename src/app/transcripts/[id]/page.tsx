import { redirect } from "next/navigation"

/** Redirects to the bot API's transcript. */
export default async function TranscriptRedirect({ params }: { params: Promise<{ id: string }> }) {
  redirect(`https://api.lowest.pro/transcripts/${encodeURIComponent((await params).id)}`)
}
