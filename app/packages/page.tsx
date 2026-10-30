import type { Metadata } from 'next'
import { pageContent } from '@/lib/server/content'
import PackagesListing from '@/components/packages/PackagesListing'
export const dynamic='force-dynamic'
export async function generateMetadata():Promise<Metadata>{const {listing}=await pageContent('packages');return {title:listing.seoTitle,description:listing.seoDescription,alternates:{canonical:'/packages'}}}
export default async function Page(){const content=await pageContent('packages');return <PackagesListing initial={{...content,packages:content.packages.filter(item=>item.enabled)}}/>}
