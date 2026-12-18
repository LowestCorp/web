import { redirect } from "next/navigation"

/** lowest.pro/transcripts/<id> → api.lowest.pro/transcripts/<id> */
export default async function TranscriptRedirect({ params }: { params: Promise<{ id: string }> }) {
  redirect(`https://api.lowest.pro/transcripts/${encodeURIComponent((await params).id)}`)
}
