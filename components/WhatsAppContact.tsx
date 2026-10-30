'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { X } from 'lucide-react'
import { serviceTabs, technologyTabs } from '@/data/navigation'
import { hireRoles } from '@/data/hire-navigation'
import { whatsappNumber } from '@/lib/site-contact'

const routes = [...serviceTabs, ...technologyTabs].flatMap(group => [...('href' in group && typeof group.href === 'string' ? [{ name: group.name, href: group.href }] : []), ...group.subTabs])
function topicFor(path: string) {
  const known = routes.find(item => item.href === path)?.name
  if (known) return known
  if (path.startsWith('/hireus/')) return hireRoles.find(role => `/hireus/${role.slug}` === path)?.label || 'developer hiring'
  if (path === '/') return 'your next project'
  if (path === '/contact') return 'a project consultation'
  if (path === '/hireus') return 'dedicated developer hiring'
  const slug = path.split('/').filter(Boolean).pop() || ''
  return slug.replace(/[-.]/g,' ').replace(/\b\w/g,letter => letter.toUpperCase()).replace(/\bIn\b/g,'in')
}
export default function WhatsAppContact() {
  const pathname = usePathname()
  const [dismissed, setDismissed] = useState('')
  const [origin, setOrigin] = useState('')
  const reduced = useReducedMotion()
  useEffect(() => { setOrigin(window.location.origin) }, [])
  const topic = topicFor(pathname)
  const message = pathname === '/' ? `Hi Digitonix, I’d like to discuss a project. Could you help me with the next steps? Page: ${origin}${pathname}` : `Hi Digitonix, I’m interested in ${topic}. Could we discuss my requirements? Page: ${origin}${pathname}`
  const href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`
  return <aside aria-label="WhatsApp support" className="fixed right-5 bottom-[calc(6rem+env(safe-area-inset-bottom))] z-40 flex max-w-[calc(100vw-40px)] items-end gap-3 sm:right-6">
    <AnimatePresence mode="wait">{dismissed !== pathname && <motion.div key={pathname} initial={{ opacity: 0, y: reduced ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduced ? 0 : 5 }} transition={{ duration: reduced ? 0 : 0.2 }} className="relative w-52 rounded-2xl rounded-br-md border border-[#e0ece5] bg-white p-4 pr-7 shadow-[0_8px_35px_#0f2a6b18]"><button type="button" onClick={() => setDismissed(pathname)} aria-label="Dismiss WhatsApp message" className="absolute top-2 right-2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><X size={12} /></button><p className="text-[10px] font-semibold uppercase tracking-widest text-[#12834b]">Let’s talk</p><a href={href} target="_blank" rel="noopener noreferrer" className="mt-1.5 block text-xs leading-relaxed text-[#45556e] hover:text-[#12834b]">{pathname === '/' ? 'Have a project in mind? Chat with Digitonix.' : `Need help with ${topic}? Let’s chat.`}</a></motion.div>}</AnimatePresence>
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`Chat on WhatsApp about ${topic}`} title="Chat with Digitonix on WhatsApp" className="grid size-14 shrink-0 place-items-center rounded-full border border-white/20 bg-[#1ab465] text-white shadow-[0_6px_24px_#128c7e45] transition hover:-translate-y-1 hover:bg-[#139c55] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#128c7e] motion-reduce:transform-none"><svg viewBox="0 0 32 32" aria-hidden="true" className="size-8 fill-current"><path d="M16.04 3a12.86 12.86 0 0 0-11 19.5L3.2 29l6.65-1.75A12.9 12.9 0 1 0 16.04 3Zm0 23.57a10.7 10.7 0 0 1-5.46-1.5l-.39-.23-3.95 1.04 1.06-3.85-.25-.4a10.72 10.72 0 1 1 9 4.94Zm5.88-8.03c-.32-.16-1.9-.94-2.2-1.05-.29-.1-.5-.16-.71.16-.22.32-.83 1.05-1.02 1.27-.19.21-.38.24-.7.08-.32-.16-1.36-.5-2.6-1.61-.96-.86-1.6-1.92-1.8-2.24-.18-.32-.01-.5.15-.66.14-.14.32-.38.48-.56.16-.19.21-.32.32-.54.1-.21.05-.4-.03-.56-.08-.16-.72-1.74-.99-2.38-.26-.62-.52-.54-.72-.55h-.62c-.21 0-.56.08-.86.4-.3.32-1.13 1.1-1.13 2.68 0 1.59 1.16 3.12 1.32 3.33.16.22 2.27 3.47 5.5 4.87.77.33 1.37.53 1.84.68.77.24 1.47.21 2.03.13.62-.1 1.9-.78 2.17-1.53.27-.75.27-1.4.19-1.53-.08-.14-.3-.22-.62-.38Z" /></svg></a>
  </aside>
}
