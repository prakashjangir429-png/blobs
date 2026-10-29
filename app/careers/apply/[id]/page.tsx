import { notFound } from 'next/navigation'
import Link from 'next/link'
import LeadForm from '@/components/LeadForm'

const roles: Record<string, string> = { '1': 'Senior Full Stack Developer', '2': 'Lead Product Designer' }
export default async function ApplyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const role = roles[id]
  if (!role) notFound()
  return <main className="bg-slate-50 px-5 pb-20 pt-36"><div className="mx-auto max-w-2xl"><Link href="/careers" className="text-sm font-semibold text-blue-800">← Back to careers</Link><h1 className="mt-6 text-3xl font-bold text-[#0f2a6b]">Apply for {role}</h1><p className="my-5 text-slate-600">Introduce yourself and include a link to your resume or portfolio. Our talent team will review your application.</p><div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-lg"><LeadForm kind="career" service={role} /></div></div></main>
}
