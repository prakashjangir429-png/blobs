import { NextRequest, NextResponse } from 'next/server'
import { createHash } from 'node:crypto'
import { database } from './database'

export class HttpError extends Error {
  constructor(public status: number, message: string) { super(message) }
}

export function sameOrigin(request: NextRequest) {
  const origin = request.headers.get('origin')
  const expected = process.env.APP_URL || request.nextUrl.origin
  if (!origin || origin !== new URL(expected).origin) throw new HttpError(403, 'Request origin is not allowed.')
}

export async function jsonBody(request: NextRequest) {
  if (!request.headers.get('content-type')?.includes('application/json')) throw new HttpError(415, 'Send JSON data.')
  const body = await request.text()
  if (Buffer.byteLength(body) > 20000) throw new HttpError(413, 'Submission is too large.')
  try { return JSON.parse(body) } catch { throw new HttpError(400, 'Invalid JSON data.') }
}

export async function rateLimit(key: string, maximum: number, seconds: number) {
  const db = await database()
  const window = Math.floor(Date.now() / (seconds * 1000))
  const id = createHash('sha256').update(`${key}:${window}`).digest('hex')
  const buckets = db.collection<{ _id: string; count: number; expiresAt: Date }>('rate_limits')
  await buckets.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 })
  let bucket
  try {
    bucket = await buckets.findOneAndUpdate({ _id: id }, {
      $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((window + 1) * seconds * 1000) },
    }, { upsert: true, returnDocument: 'after' })
  } catch (error) {
    if ((error as { code?: number }).code !== 11000) throw error
    bucket = await buckets.findOneAndUpdate({ _id: id }, { $inc: { count: 1 } }, { returnDocument: 'after' })
  }
  if (!bucket || bucket.count > maximum) throw new HttpError(429, 'Too many attempts. Please try again later.')
}

export function apiError(error: unknown) {
  if (error instanceof HttpError) return NextResponse.json({ error: error.message }, { status: error.status })
  // Database errors can contain connection credentials. Never send or log their raw messages.
  console.error('Lead administration request failed:', error instanceof Error ? error.name : 'UnknownError')
  return NextResponse.json({ error: 'Service temporarily unavailable. Please try again shortly.' }, { status: 503 })
}
