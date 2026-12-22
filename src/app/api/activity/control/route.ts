import { forwardActivity } from "@/lib/activity/proxy"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export const maxDuration = 30

export function POST(req: Request) {
  return forwardActivity(req, "control")
}
