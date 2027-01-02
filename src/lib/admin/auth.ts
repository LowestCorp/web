import { createHash, createHmac, timingSafeEqual } from "crypto"
import { cookies } from "next/headers"
import { BotResponseError, botFetch } from "./bot"

/** Signed /admin session. The bot API key never reaches the browser. */
const COOKIE = "lowest_admin"
const MAX_AGE_MS = 8 * 60 * 60 * 1000

function secret(): string {
  const value = process.env.ADMIN_SESSION_SECRET
  if (!value || value.length < 32 || !process.env.ADMIN_API_KEY?.trim() || value.startsWith("cambia-")) throw new Error("Admin unavailable")
  return value
}

function keyHash(): string {
  return createHash("sha256").update(JSON.stringify([process.env.ADMIN_API_KEY, process.env.ADMIN_PASSWORD])).digest("hex").slice(0, 16)
}

function signature(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("base64url")
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a)
  const right = Buffer.from(b)
  return left.length === right.length && timingSafeEqual(left, right)
}

export async function createAdminSession(): Promise<void> {
  const expires = Date.now() + MAX_AGE_MS
  const payload = `${expires}.${keyHash()}`
  const jar = await cookies()
  jar.set(COOKIE, `${payload}.${signature(payload)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/admin",
    maxAge: Math.floor(MAX_AGE_MS / 1000),
  })
}

// Logout ends every admin session; the bot remembers when.
async function revokedAt(): Promise<number> {
  try {
    return Number((await botFetch<{ revokedAt: number }>("/admin-session")).revokedAt) || 0
  } catch (error) {
    if (error instanceof BotResponseError && error.status === 404) return 0
    throw error
  }
}

export async function clearAdminSession(): Promise<void> {
  if (await isAdmin()) await botFetch("/admin-session", { method: "POST", body: JSON.stringify({ at: Date.now() }) }).catch(() => null)
  const jar = await cookies()
  jar.set(COOKIE, "", { path: "/admin", maxAge: 0 })
}

export async function isAdmin(): Promise<boolean> {
  try {
    const value = (await cookies()).get(COOKIE)?.value
    if (!value) return false
    const parts = value.split(".")
    if (parts.length !== 3) return false
    const [exp, hash, sig] = parts
    if (!safeEqual(sig, signature(`${exp}.${hash}`))) return false
    if (!safeEqual(hash, keyHash())) return false
    return Number(exp) > Date.now() && Number(exp) - MAX_AGE_MS > await revokedAt()
  } catch {
    return false
  }
}

export async function assertAdmin(): Promise<void> {
  if (!(await isAdmin())) throw new Error("Unauthorized")
}
