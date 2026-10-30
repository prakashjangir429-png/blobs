import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/server/auth'
import { database } from '@/lib/server/database'
import { apiError, HttpError } from '@/lib/server/http'
import { leadStatuses } from '@/lib/leads'
import type { Filter, Document } from 'mongodb'

export const dynamic = 'force-dynamic'
export async function GET(request: NextRequest) {
  try {
    await requireAdmin()
    const params = request.nextUrl.searchParams
    const page = Math.max(1, Math.min(100000, Number(params.get('page')) || 1))
    if (!Number.isInteger(page)) throw new HttpError(400, 'Invalid page.')
    const pageSize = Number(params.get('pageSize') || 20)
    if (![10, 20, 50].includes(pageSize)) throw new HttpError(400, 'Choose a page size of 10, 20, or 50.')
    const status = params.get('status') || ''
    const kind = params.get('kind') || ''
    const source = (params.get('source') || '').slice(0, 500)
    const query = (params.get('q') || '').trim().slice(0, 100)
    const sort = params.get('sort') || 'latest'
    const range = params.get('range') || 'all'
    if (!['latest', 'oldest', 'name'].includes(sort)) throw new HttpError(400, 'Invalid sort order.')
    if (!['all', '24h', '7', '30'].includes(range)) throw new HttpError(400, 'Invalid date range.')
    const scope: Filter<Document> = range === 'all' ? {} : { createdAt: { $gte: new Date(Date.now() - (range === '24h' ? 1 : Number(range)) * 86400000) } }
    const filter: Filter<Document> = { ...scope }
    if (status) {
      if (!leadStatuses.includes(status as typeof leadStatuses[number])) throw new HttpError(400, 'Invalid status.')
      filter.status = status
    }
    if (kind) {
      if (!['enquiry', 'newsletter', 'career'].includes(kind)) throw new HttpError(400, 'Invalid lead type.')
      filter.kind = kind
    }
    if (source) filter.sourceRoute = source
    if (query) {
      const literal = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      filter.$or = ['name', 'email', 'phone', 'company', 'sourceRoute', 'service', 'message'].map(field => ({ [field]: { $regex: literal, $options: 'i' } }))
    }
    const leads = (await database()).collection('leads')
    const [items, total, counts, sources] = await Promise.all([
      leads.find(filter).sort(sort === 'name' ? { name: 1, _id: 1 } : sort === 'oldest' ? { createdAt: 1, _id: 1 } : { createdAt: -1, _id: -1 }).skip((page - 1) * pageSize).limit(pageSize).toArray(),
      leads.countDocuments(filter),
      leads.aggregate([{ $match: scope }, { $group: { _id: '$status', count: { $sum: 1 } } }]).toArray(),
      leads.distinct('sourceRoute'),
    ])
    return NextResponse.json({ items, total, page, pageSize, counts, sources: sources.sort() }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) { return apiError(error) }
}
