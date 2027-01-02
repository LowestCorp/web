"use server"

import { headers } from "next/headers"
import { assertAdmin, clearAdminSession, createAdminSession } from "@/lib/admin/auth"
import { safeLink } from "@/lib/site/banner"
import { adminSetupIssue, BotResponseError, botFetch, validateAdminKey } from "@/lib/admin/bot"
import type { Announcement } from "@/lib/site/live"
import type { SiteSettings } from "@/lib/site/settings"

const attempts = new Map<string, { count: number; at: number }>()
const WINDOW = 15 * 60_000
const MAX_ATTEMPTS = 5

async function clientIp(): Promise<string> {
  return process.env.VERCEL ? (await headers()).get("x-vercel-forwarded-for") || "local" : "local"
}

function rateLimited(ip: string): boolean {
  const now = Date.now()
  const entry = attempts.get(ip)
  if (!entry || now - entry.at >= WINDOW) {
    if (attempts.size >= 2048) attempts.delete(attempts.keys().next().value!)
    attempts.set(ip, { count: 1, at: now })
    return false
  }
  entry.count += 1
  return entry.count > MAX_ATTEMPTS
}

// The bot counts for all instances. An older bot answers 404.
async function sharedLimit(client: string): Promise<boolean> {
  try {
    return (await botFetch<{ allowed: boolean }>("/admin-attempt", { method: "POST", body: JSON.stringify({ client }) })).allowed
  } catch (error) {
    if (error instanceof BotResponseError && error.status === 404) return true
    throw error
  }
}

export async function loginAdmin(candidate: string): Promise<{ ok: boolean; error?: string }> {
  const issue = adminSetupIssue()
  if (issue) return { ok: false, error: issue }
  const value = typeof candidate === "string" ? candidate : ""
  if (!value || value.length > 512) return { ok: false, error: "Invalid password." }

  const ip = await clientIp()
  if (rateLimited(ip)) return { ok: false, error: "Too many attempts. Wait a few minutes." }

  try {
    if (!(await sharedLimit(ip))) return { ok: false, error: "Too many attempts. Wait a few minutes." }
    const result = await validateAdminKey(value)
    if (!result.valid) return { ok: false, error: "Invalid password." }
    await createAdminSession()
    attempts.delete(ip)
    return { ok: true }
  } catch {
    return { ok: false, error: "Could not verify the bot connection. Check the HTTPS origin and shared API key." }
  }
}

export async function logoutAdmin(): Promise<void> {
  await clearAdminSession()
}

export async function listOutages(): Promise<Announcement[]> {
  await assertAdmin()
  return botFetch<Announcement[]>("/outages")
}

function checkLink(body: Record<string, unknown>) {
  const link = body.link
  if (link && (typeof link !== "string" || !safeLink(link))) throw new Error("Links must be https:// or an internal path")
}

export async function createOutage(body: Record<string, unknown>): Promise<Announcement> {
  await assertAdmin()
  checkLink(body)
  return botFetch<Announcement>("/outages", { method: "POST", body: JSON.stringify(body) })
}

export async function updateOutage(id: string, body: Record<string, unknown>): Promise<Announcement> {
  await assertAdmin()
  checkLink(body)
  return botFetch<Announcement>(`/outages/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  })
}

export async function deleteOutage(id: string): Promise<{ ok: boolean }> {
  await assertAdmin()
  return botFetch<{ ok: boolean }>(`/outages/${encodeURIComponent(id)}`, { method: "DELETE" })
}

export async function getSiteSettings(): Promise<SiteSettings> {
  await assertAdmin()
  return botFetch<SiteSettings>("/site")
}

export async function saveSiteSettings(settings: SiteSettings): Promise<SiteSettings> {
  await assertAdmin()
  return botFetch<SiteSettings>("/site", {
    method: "PUT",
    body: JSON.stringify({
      name: settings.name,
      description: settings.description,
      logo: settings.logo,
      hero: settings.hero,
      cta: settings.cta,
      links: settings.links,
      footer: settings.footer,
    }),
  })
}
