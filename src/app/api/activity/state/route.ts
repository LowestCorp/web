import { forwardActivity } from "@/lib/activity/proxy"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export function GET(req: Request) {
  return forwardActivity(req, "state")
}
