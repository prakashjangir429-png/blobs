import { NextRequest, NextResponse } from 'next/server'
import { ObjectId } from 'mongodb'
import { z } from 'zod'
import { requireAdmin } from '@/lib/server/auth'
import { database } from '@/lib/server/database'
import { apiError, HttpError, jsonBody, sameOrigin } from '@/lib/server/http'
import { leadStatuses } from '@/lib/leads'

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    sameOrigin(request)
    await requireAdmin()
    const { id } = await context.params
    if (!/^[a-f0-9]{24}$/i.test(id)) throw new HttpError(400, 'Invalid lead ID.')
    const parsed = z.object({ status: z.enum(leadStatuses), notes: z.string().trim().max(5000) }).strict().safeParse(await jsonBody(request))
    if (!parsed.success) throw new HttpError(400, 'Choose a valid status and notes up to 5,000 characters.')
    const result = await (await database()).collection('leads').findOneAndUpdate({ _id: new ObjectId(id) }, { $set: { ...parsed.data, updatedAt: new Date() } }, { returnDocument: 'after' })
    if (!result) throw new HttpError(404, 'Lead not found.')
    return NextResponse.json({ lead: result }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) { return apiError(error) }
}
