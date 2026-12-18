import "server-only"
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto"
import type { NextResponse } from "next/server"

const secure = process.env.NODE_ENV === "production"
const prefix = secure ? "__Host-" : ""
export const STATE = `${prefix}dashboard_state`
export const SESSION = `${prefix}dashboard_session`
const options = { httpOnly: true, sameSite: "lax", secure, path: "/" } as const

function key() {
  const secret = process.env.DASHBOARD_SESSION_SECRET
  if (!secret || Buffer.byteLength(secret) < 32) throw new Error("Invalid dashboard secret")
  return createHash("sha256").update(secret).digest()
}

export function writeCookie(response: NextResponse, name: string, value: string, maxAge: number) {
  const iv = randomBytes(12)
  const cipher = createCipheriv("aes-256-gcm", key(), iv)
  cipher.setAAD(Buffer.from(name))
  const data = JSON.stringify({ value, expires: Date.now() + maxAge * 1000 })
  const body = Buffer.concat([cipher.update(data), cipher.final()])
  const sealed = Buffer.concat([iv, cipher.getAuthTag(), body]).toString("base64url")
  response.cookies.set(name, sealed, { ...options, maxAge })
}

export function readCookie(name: string, sealed?: string): string | null {
  if (!sealed) return null
  try {
    const bytes = Buffer.from(sealed, "base64url")
    const decipher = createDecipheriv("aes-256-gcm", key(), bytes.subarray(0, 12))
    decipher.setAAD(Buffer.from(name))
    decipher.setAuthTag(bytes.subarray(12, 28))
    const data = Buffer.concat([decipher.update(bytes.subarray(28)), decipher.final()])
    const { value, expires } = JSON.parse(data.toString())
    return typeof value === "string" && expires > Date.now() ? value : null
  } catch {
    return null
  }
}

export function clearCookie(response: NextResponse, name: string) {
  response.cookies.set(name, "", { ...options, maxAge: 0 })
}
