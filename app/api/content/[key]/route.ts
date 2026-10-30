import { NextResponse } from 'next/server'
import { isContentKey } from '@/lib/content-types'
import { pageContent } from '@/lib/server/content'

export const dynamic = 'force-dynamic'
export async function GET(_request: Request, context: { params: Promise<{ key: string }> }) {
  const { key } = await context.params
  if (!isContentKey(key)) return NextResponse.json({ error: 'Content not found.' }, { status: 404 })
  if (key === 'packages') { const content=await pageContent('packages'); return NextResponse.json({data:{...content,packages:content.packages.filter(item=>item.enabled)}},{headers:{'Cache-Control':'no-store'}}) }
  if (key === 'portfolio') { const content=await pageContent('portfolio'); return NextResponse.json({data:{...content,projects:content.projects.filter(project=>project.enabled)}},{headers:{'Cache-Control':'no-store'}}) }
  return NextResponse.json({ data: await pageContent(key) }, { headers: { 'Cache-Control': 'no-store' } })
}
