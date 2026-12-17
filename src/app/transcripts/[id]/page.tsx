import { redirect } from "next/navigation"

/** lowest.pro/transcripts/<id> → api.lowest.pro/transcripts/<id> */
export default function TranscriptRedirect({ params }: { params: { id: string } }) {
  redirect(`https://api.lowest.pro/transcripts/${encodeURIComponent(params.id)}`)
}
