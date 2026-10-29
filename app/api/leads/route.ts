import { NextRequest, NextResponse } from 'next/server'
import { database } from '@/lib/server/database'
import { apiError, HttpError, jsonBody, rateLimit, sameOrigin } from '@/lib/server/http'
import { leadSchema } from '@/lib/leads'

export const runtime = 'nodejs'
export async function POST(request: NextRequest) {
  try {
    sameOrigin(request)
    const parsed = leadSchema.safeParse(await jsonBody(request))
    if (!parsed.success) throw new HttpError(400, parsed.error.issues[0].message)
    const { website, ...lead } = parsed.data
    if (website) throw new HttpError(400, 'Unable to accept this submission.')
    await rateLimit(`lead:${lead.email}`, 5, 600)
    await rateLimit(`lead-ip:${request.headers.get('x-forwarded-for')?.split(',')[0] || 'local'}`, 30, 600)
    const collection = (await database()).collection('leads')
    await collection.createIndex({ createdAt: -1 })
    await collection.createIndex({ status: 1, sourceRoute: 1, createdAt: -1 })
    const now = new Date()
    const result = await collection.insertOne({ ...lead, status: 'new', notes: '', createdAt: now, updatedAt: now })
    return NextResponse.json({ id: result.insertedId.toString(), message: 'Thank you! Your request has been received.' }, { status: 201 })
  } catch (error) { return apiError(error) }
}
