import "server-only"
import { cache } from "react"
import { botFetch } from "@/lib/admin/bot"

/** Closed when the bot cannot answer. */
export const hasEarlyAccess = cache((userId: string): Promise<boolean> =>
  botFetch<{ early: boolean }>(`/dashboard/early/${userId}`).then(r => r.early === true, () => false))
