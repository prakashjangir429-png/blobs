'use client'

import { usePathname } from 'next/navigation'
import LeadForm from './LeadForm'

const copy: Record<string, [string, string]> = {
  packages: ['Let’s find the right starting package', 'Share your goals and requirements. We’ll help you choose a package and confirm the right scope for your project.'],
  services: ['Let’s find the right solution for your business', 'Share your goals and our specialists will recommend the services that fit your next stage of growth.'],
  portfolio: ['Have a project like this in mind?', 'Tell us what you want to build. We will help turn your inspiration into a practical plan.'],
  technologies: ['Build with the right technology partner', 'Get guidance on your stack, architecture, and development roadmap from our engineering team.'],
  hireus: ['Find the developers your team needs', 'Tell us about your skills requirements, team size, and timeline. We will help you find the right fit.'],
  blog: ['Turn these ideas into your next project', 'Discuss your challenges with our team and explore how these insights can work for your business.'],
  about: ['Let’s build something great together', 'Meet your next technology partner. Share your vision and start a conversation with Digitonix.'],
  careers: ['Your next chapter starts here', 'Tell us about your experience, the role you want, and what you would bring to our team.'],
}

export default function PageEnquiry() {
  const pathname = usePathname()
  const parts = pathname.split('/').filter(Boolean)
  // These routes already render their own functional form.
  if (!parts.length || parts[0] === 'contact' || parts[0] === 'hireus' || ((parts[0] === 'portfolio' || parts[0] === 'packages') && parts.length > 1) || (parts[0] === 'careers' && parts.length > 1) || !copy[parts[0]]) return null
  const [title, description] = copy[parts[0]]
  const topic = parts[1]?.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ') || ''
  return <section id="page-enquiry" className="border-t border-slate-200 bg-[#f8f9fc] px-5 py-20"><div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-2">
    <div><p className="mb-4 text-sm font-bold uppercase tracking-widest text-[#c62828]">{parts[0] === 'careers' ? 'Join Digitonix' : 'Free consultation'}</p><h2 className="text-3xl font-bold leading-tight text-[#0f2a6b] md:text-4xl">{topic ? `${title} — ${topic}` : title}</h2><p className="mt-5 max-w-lg text-lg leading-relaxed text-slate-600">{description}</p><ul className="mt-8 space-y-3 text-slate-700"><li>✓ A conversation focused on your goals</li><li>✓ Guidance from our experienced team</li><li>✓ Clear next steps</li></ul></div>
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-lg md:p-8"><h3 className="mb-5 text-xl font-bold text-[#0f2a6b]">{parts[0] === 'careers' ? 'Introduce yourself' : 'Tell us what you need'}</h3><LeadForm key={pathname} service={topic} kind={parts[0] === 'careers' ? 'career' : 'enquiry'} /></div>
  </div></section>
}
