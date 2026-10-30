import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { pageContent } from '@/lib/server/content'
import LocationLanding from '@/components/LocationLanding'

export const dynamic = 'force-dynamic'
type Props = { params: Promise<{ locationSlug: string }> }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locationSlug } = await params
  const { pages } = await pageContent('locations')
  const page = pages.find(item => item.slug === locationSlug && item.enabled)
  if (!page) return { title: 'Page not found', robots: { index: false } }
  return { title: page.seo.title, description: page.seo.description, alternates: { canonical: `/${page.slug}` }, openGraph: { title: page.seo.title, description: page.seo.description, url: `/${page.slug}`, ...(page.seo.image ? { images: [page.seo.image] } : {}) } }
}
export default async function Page({ params }: Props) {
  const { locationSlug } = await params
  const { pages } = await pageContent('locations')
  const page = pages.find(item => item.slug === locationSlug && item.enabled)
  if (!page) notFound()
  return <LocationLanding page={page} pages={pages} />
}
