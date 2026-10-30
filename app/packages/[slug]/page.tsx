import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { pageContent } from '@/lib/server/content'
import { packageText } from '@/lib/package-content'
import PackageDetail from '@/components/packages/PackageDetail'
export const dynamic='force-dynamic'
type Props={params:Promise<{slug:string}>}
export async function generateMetadata({params}:Props):Promise<Metadata>{const {slug}=await params;const {packages}=await pageContent('packages');const item=packages.find(item=>item.enabled&&item.slug===slug);if(!item)return {title:'Package not found',robots:{index:false}};return {title:packageText(item.seo.title,item),description:packageText(item.seo.description,item),keywords:item.seo.keywords,alternates:{canonical:`/packages/${item.slug}`}}}
export default async function Page({params}:Props){const {slug}=await params;const {packages}=await pageContent('packages');const item=packages.find(item=>item.enabled&&item.slug===slug);if(!item)notFound();return <PackageDetail item={item} related={packages.filter(other=>other.enabled&&item.related.slugs.includes(other.slug)&&other.slug!==slug)}/>}
