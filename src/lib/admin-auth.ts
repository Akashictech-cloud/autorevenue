import { createHmac, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'

const COOKIE_NAME = 'autorevenue_admin_session'
const SESSION_SECONDS = 60 * 60 * 12

function secret() {
  const value = process.env.ADMIN_SESSION_SECRET
  if (!value || value.length < 32) throw new Error('ADMIN_SESSION_SECRET must be at least 32 characters')
  return value
}

function safeEqual(left: string, right: string) {
  const a = Buffer.from(left)
  const b = Buffer.from(right)
  return a.length === b.length && timingSafeEqual(a, b)
}

function sign(payload: string) {
  return createHmac('sha256', secret()).update(payload).digest('base64url')
}

export function isAdminCredentialsValid(email: string, password: string) {
  const expectedEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase()
  const expectedPassword = process.env.ADMIN_PASSWORD || ''
  if (!expectedEmail || !expectedPassword) throw new Error('Admin login is not configured')
  return safeEqual(email.trim().toLowerCase(), expectedEmail) && safeEqual(password, expectedPassword)
}

export function createAdminSession(email: string) {
  const payload = Buffer.from(JSON.stringify({
    email: email.trim().toLowerCase(),
    exp: Math.floor(Date.now() / 1000) + SESSION_SECONDS,
  })).toString('base64url')
  return `${payload}.${sign(payload)}`
}

export function verifyAdminToken(token?: string | null) {
  if (!token) return false
  const [payload, signature, extra] = token.split('.')
  if (!payload || !signature || extra) return false
  try {
    if (!safeEqual(signature, sign(payload))) return false
    const session = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { email?: string; exp?: number }
    return session.email === (process.env.ADMIN_EMAIL || '').trim().toLowerCase()
      && typeof session.exp === 'number' && session.exp > Math.floor(Date.now() / 1000)
  } catch {
    return false
  }
}

export async function isAdminAuthenticated() {
  const cookieStore = await cookies()
  return verifyAdminToken(cookieStore.get(COOKIE_NAME)?.value)
}

export const adminCookie = {
  name: COOKIE_NAME,
  maxAge: SESSION_SECONDS,
}
