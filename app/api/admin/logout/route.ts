import { NextRequest, NextResponse } from 'next/server'
import { revokeSession, SESSION_COOKIE } from '@/lib/server/auth'
import { apiError, sameOrigin } from '@/lib/server/http'

export async function POST(request: NextRequest) {
  try {
    sameOrigin(request)
    await revokeSession()
    const response = NextResponse.json({ ok: true })
    response.cookies.set(SESSION_COOKIE, '', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 0 })
    return response
  } catch (error) { return apiError(error) }
}
