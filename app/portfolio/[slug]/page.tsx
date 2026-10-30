import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { pageContent } from '@/lib/server/content'
import PortfolioCaseStudy from '@/components/portfolio/PortfolioCaseStudy'
export const dynamic='force-dynamic'
type Props={params:Promise<{slug:string}>}
export async function generateMetadata({params}:Props):Promise<Metadata>{const {slug}=await params;const {projects}=await pageContent('portfolio');const project=projects.find(item=>item.slug===slug&&item.enabled);if(!project)return {title:'Project not found',robots:{index:false}};return {title:project.seo.title,description:project.seo.description,keywords:project.seo.keywords,alternates:{canonical:`/portfolio/${project.slug}`},openGraph:{title:project.seo.title,description:project.seo.description,images:project.image?[project.image]:[]}}}
export default async function PortfolioPage({params}:Props){const {slug}=await params;const content=await pageContent('portfolio');const project=content.projects.find(item=>item.slug===slug&&item.enabled);if(!project)notFound();const related=content.projects.filter(item=>item.enabled&&project.related.slugs.includes(item.slug)&&item.slug!==slug);return <PortfolioCaseStudy project={project} related={related} categoryLabel={content.categories.find(item=>item.id===project.category)?.label||project.category}/>}
