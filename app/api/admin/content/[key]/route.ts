import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { requireAdmin } from '@/lib/server/auth'
import { database } from '@/lib/server/database'
import { apiError, HttpError, sameOrigin } from '@/lib/server/http'
import { isContentKey } from '@/lib/content-types'
import { contentDefaults, contentDocument, validateContent, validateLocations, validatePortfolio, validatePackages } from '@/lib/server/content'

type Context = { params: Promise<{ key: string }> }
export async function GET(_request: NextRequest, context: Context) {
  try {
    await requireAdmin()
    const { key } = await context.params
    if (!isContentKey(key)) throw new HttpError(404, 'Content page not found.')
    const templates = Object.fromEntries(Object.entries(contentDefaults[key]).filter(([, value]) => Array.isArray(value) && value.length).map(([name, value]) => [name, (value as unknown[])[0]]))
    return NextResponse.json({ ...await contentDocument(key), templates }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) { return apiError(error) }
}
export async function PUT(request: NextRequest, context: Context) {
  try {
    sameOrigin(request)
    const session = await requireAdmin()
    const { key } = await context.params
    if (!isContentKey(key)) throw new HttpError(404, 'Content page not found.')
    if (!request.headers.get('content-type')?.includes('application/json')) throw new HttpError(415, 'Send JSON content.')
    if (Number(request.headers.get('content-length')) > 5 * 1024 * 1024) throw new HttpError(413, 'Content exceeds the 5 MB limit.')
    const text = await request.text()
    if (Buffer.byteLength(text) > 5 * 1024 * 1024) throw new HttpError(413, 'Content exceeds the 5 MB limit.')
    let body
    try { body = JSON.parse(text) } catch { throw new HttpError(400, 'Invalid content data.') }
    if (!Number.isInteger(body.revision) || body.revision < 0) throw new HttpError(400, 'Invalid content version. Reload the page.')
    validateContent(body.data, contentDefaults[key])
    if (key === 'locations') validateLocations(body.data)
    if (key === 'portfolio') validatePortfolio(body.data)
    if (key === 'packages') validatePackages(body.data)
    const collection = (await database()).collection('page_content')
    await collection.createIndex({ key: 1 }, { unique: true })
    const now = new Date()
    if (body.revision === 0) {
      try { await collection.insertOne({ key, data: body.data, ...(key === 'packages' ? { packagesSchemaVersion: 2 } : {}), revision: 1, updatedAt: now, updatedBy: session.email }) }
      catch (error) { if ((error as { code?: number }).code === 11000) throw new HttpError(409, 'This content has changed. Reload it before saving your changes.'); throw error }
    } else {
      const result = await collection.updateOne({ key, revision: body.revision }, { $set: { data: body.data, ...(key === 'packages' ? { packagesSchemaVersion: 2 } : {}), updatedAt: now, updatedBy: session.email }, $inc: { revision: 1 } })
      if (!result.matchedCount) throw new HttpError(409, 'This content has changed. Reload it before saving your changes.')
    }
    revalidatePath('/', 'layout')
    return NextResponse.json({ revision: body.revision + 1, updatedAt: now }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) { return apiError(error) }
}
