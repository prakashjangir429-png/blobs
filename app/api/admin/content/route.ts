import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/server/auth'
import { apiError } from '@/lib/server/http'
import { contentKeys, contentLabels } from '@/lib/content-types'
import { contentDefaults } from '@/lib/server/content'

export async function GET() {
  try {
    await requireAdmin()
    return NextResponse.json({ pages: contentKeys.map(key => ({ key, label: contentLabels[key], sections: Object.keys(contentDefaults[key]) })) }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) { return apiError(error) }
}
