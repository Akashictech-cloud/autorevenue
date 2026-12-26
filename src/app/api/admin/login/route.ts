import { NextRequest, NextResponse } from 'next/server'
import { adminCookie, createAdminSession, isAdminCredentialsValid } from '@/lib/admin-auth'

export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const email = typeof body.email === 'string' ? body.email : ''
    const password = typeof body.password === 'string' ? body.password : ''
    if (!email || !password) return NextResponse.json({ error: 'Email and password are required' }, { status: 400 })
    if (!isAdminCredentialsValid(email, password)) return NextResponse.json({ error: 'Invalid administrator credentials' }, { status: 401 })
    const response = NextResponse.json({ success: true })
    response.cookies.set(adminCookie.name, createAdminSession(email), {
      httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax',
      path: '/', maxAge: adminCookie.maxAge,
    })
    return response
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Login failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
