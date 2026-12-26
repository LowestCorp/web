import "server-only"
import { z } from "zod"
import { botFetch } from "@/lib/admin/bot"
import { client } from "./oauth"

async function discord(token: string, path: string, init: RequestInit = {}) {
  const response = await fetch(`https://discord.com/api/v10/users/@me${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(8000),
  })
  if (!response.ok) throw new Error("Discord request failed")
  return response.json()
}

/** Writes the profile card and says whether the user has early access. */
export async function linkRole(token: string) {
  const { id } = z.object({ id: z.string().regex(/^\d+$/) }).parse(await discord(token, ""))
  const { early } = await botFetch<{ early: boolean }>(`/dashboard/early/${id}`)
  await discord(token, `/applications/${client().client_id}/role-connection`, {
    method: "PUT",
    body: JSON.stringify({ platform_name: "lowest bot", platform_username: id, metadata: { early_dashboard: early ? 1 : 0 } }),
  })
  return early
}
