import { NextRequest, NextResponse } from 'next/server'
import { createSession, ensureConfiguredAdmin, SESSION_COOKIE, SESSION_SECONDS, verifyPassword } from '@/lib/server/auth'
import { apiError, HttpError, jsonBody, rateLimit, sameOrigin } from '@/lib/server/http'
import { z } from 'zod'

export const runtime = 'nodejs'
export async function POST(request: NextRequest) {
  try {
    sameOrigin(request)
    const parsed = z.object({ email: z.string().trim().email().max(254), password: z.string().min(1).max(256) }).safeParse(await jsonBody(request))
    if (!parsed.success) throw new HttpError(400, 'Enter your email and password.')
    const { email, password } = parsed.data
    await rateLimit(`login:${email.toLowerCase()}`, 10, 900)
    await rateLimit(`login-ip:${request.headers.get('x-forwarded-for')?.split(',')[0] || 'local'}`, 30, 900)
    const configuredEmail = process.env.ADMIN_EMAIL?.toLowerCase()
    const configuredHash = process.env.ADMIN_PASSWORD_HASH
    if (!configuredEmail || !configuredHash) throw new HttpError(503, 'Admin access has not been configured.')
    const validPassword = verifyPassword(password, configuredHash)
    if (email.toLowerCase() !== configuredEmail || !validPassword) throw new HttpError(401, 'Incorrect email or password.')
    await ensureConfiguredAdmin()
    const token = await createSession(configuredEmail)
    const response = NextResponse.json({ ok: true })
    response.cookies.set(SESSION_COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: SESSION_SECONDS })
    response.headers.set('Cache-Control', 'no-store')
    return response
  } catch (error) { return apiError(error) }
}
