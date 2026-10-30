'use client'
import { useEffect, useRef, useState } from 'react'

type Item = { label: string; href: string }
export default function LocationSectionNav({ items }: { items: Item[] }) {
  const [active, setActive] = useState(items[0]?.href || '')
  const nav = useRef<HTMLElement>(null)
  const key = items.map(item => item.href).join('|')
  useEffect(() => {
    const targets = key.split('|').filter(href => href.startsWith('#')).map(href => document.getElementById(href.slice(1))).filter((item): item is HTMLElement => !!item)
    const observer = new IntersectionObserver(entries => { const visible = entries.filter(entry => entry.isIntersecting).sort((a,b) => a.boundingClientRect.top - b.boundingClientRect.top); if (visible[0]) setActive(`#${visible[0].target.id}`) }, { rootMargin: '-100px 0px -55% 0px', threshold: 0 })
    targets.forEach(target => observer.observe(target))
    return () => observer.disconnect()
  }, [key])
  useEffect(() => { const selected = nav.current?.querySelector<HTMLElement>('[aria-current="location"]'); if (selected && nav.current) { const left = selected.offsetLeft - nav.current.offsetLeft - 12; nav.current.scrollTo({ left: Math.max(0,left), behavior: 'instant' }) } }, [active])
  if (!items.length) return null
  return <div className="sticky top-[76px] z-20 border-y border-[#e4e9f4] bg-white/95 px-5 backdrop-blur-xl"><nav ref={nav} aria-label="On this page" className="relative mx-auto flex max-w-7xl gap-6 overflow-x-auto whitespace-nowrap [scrollbar-width:none] sm:gap-8">{items.map(item => <a key={item.href} href={item.href} onClick={() => setActive(item.href)} aria-current={active === item.href ? 'location' : undefined} className={`border-b-2 py-5 text-xs font-semibold transition ${active === item.href ? 'border-[#2457ef] text-[#2457ef]' : 'border-transparent text-[#66758e] hover:text-[#2457ef]'}`}>{item.label}</a>)}</nav></div>
}
