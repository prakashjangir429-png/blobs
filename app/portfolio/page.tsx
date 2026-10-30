import type { Metadata } from 'next'
import { pageContent } from '@/lib/server/content'
import PortfolioListing from '@/components/portfolio/PortfolioListing'
export const dynamic='force-dynamic'
export async function generateMetadata():Promise<Metadata>{const {listing}=await pageContent('portfolio');return {title:listing.seoTitle,description:listing.seoDescription,alternates:{canonical:'/portfolio'}}}
export default async function PortfolioPage(){const content=await pageContent('portfolio');return <PortfolioListing initial={{...content,projects:content.projects.filter(project=>project.enabled)}}/>}
