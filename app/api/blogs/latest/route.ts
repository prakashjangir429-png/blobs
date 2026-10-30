import { NextResponse } from 'next/server'
import { blogImage } from '@/lib/blog-image'

export async function GET() {
  try {
    const base = process.env.NEXT_PUBLIC_API_URL || 'https://newsbackend-ebon.vercel.app/api'
    const response = await fetch(`${base.replace(/\/$/, '')}/blogs?status=published&sortBy=createdAt&sortOrder=desc&limit=9`, { cache: 'no-store', signal: AbortSignal.timeout(10000) })
    if (!response.ok) throw new Error('Blog service unavailable')
    const result = await response.json()
    if (result.success === false || !Array.isArray(result.data)) throw new Error('Invalid blog response')
    const posts = result.data.filter((post: Record<string, unknown>) => post && post.status === 'published' && typeof post.slug === 'string' && typeof post.title === 'string').slice(0,9).map((post: Record<string, unknown>) => ({
      id: post.id || post._id, slug: post.slug, title: post.title, excerpt: typeof post.excerpt === 'string' ? post.excerpt : '',
      featuredImage: blogImage([post.featuredImage, post.image]), category: typeof post.categoryName === 'string' ? post.categoryName : typeof post.category === 'string' ? post.category : 'Technology',
      date: post.date || post.createdAt, readTime: post.readTime, views: post.views, featured: post.featured,
    }))
    return NextResponse.json({ posts }, { headers: { 'Cache-Control': 'no-store' } })
  } catch { return NextResponse.json({ error: 'Latest articles are temporarily unavailable.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } }) }
}
