import { forwardActivity } from "@/lib/activity/proxy"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export const maxDuration = 30

/** Recomendaciones e historial del propio usuario; el POST borra su historial. */
export function GET(req: Request) {
  return forwardActivity(req, "foryou")
}

export function POST(req: Request) {
  return forwardActivity(req, "foryou")
}