'use client'

import type { Json } from '@/lib/content-types'
const label = (value: string) => value.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/^\w/,letter=>letter.toUpperCase())
export default function LocationContentTools({ value, prefix, portfolio = false, packages = false }: { value: Json; prefix: string; portfolio?: boolean; packages?: boolean }) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const sections=Object.entries(value).filter(([,child])=>child && typeof child==='object')
  function jump(name: string) {
    const root=document.getElementById('content-fields')
    const target=Array.from(root?.querySelectorAll<HTMLDetailsElement>('details[data-content-path]')||[]).find(element=>element.dataset.contentPath===`${prefix}.${name}`)
    if(!target)return
    target.open=true
    let parent=target.parentElement
    while(parent && parent!==root){if(parent instanceof HTMLDetailsElement)parent.open=true;parent=parent.parentElement}
    target.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
    target.querySelector('summary')?.focus({preventScroll:true})
  }
  function expand(open: boolean) { document.getElementById('content-fields')?.querySelectorAll<HTMLDetailsElement>('details').forEach(element=>{element.open=open}) }
  return <div className="mb-6 rounded-2xl border border-[#dce6fa] bg-[#f5f8ff] p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-sm font-semibold text-[#375786]">{packages ? 'Package content sections' : portfolio ? 'Portfolio project sections' : 'Location page sections'}</p><p className="mt-1 text-xs leading-relaxed text-[#8b9bb4]">{sections.length} editable sections. Open a section to change its content, cards, links, visibility, or images.</p></div>{typeof value.slug==='string' && /^[a-z0-9][a-z0-9.-]*$/.test(value.slug)&&<a href={`${packages ? '/packages' : portfolio ? '/portfolio' : ''}/${value.slug}`} target="_blank" rel="noreferrer" className="rounded-lg border border-[#d8e3f8] bg-white px-3 py-2 text-xs font-semibold text-[#4b70ad]">Preview page</a>}</div><label className="mt-4 block text-[11px] font-medium text-[#758aab]">Jump to section<select aria-label={packages ? 'Jump to package section' : portfolio ? 'Jump to portfolio section' : 'Jump to location section'} defaultValue="" onChange={event=>{jump(event.target.value);event.target.value=''}} className="mt-2 w-full rounded-xl border border-[#dbe4f5] bg-white px-3 py-3 text-xs text-[#526f9c]"><option value="" disabled>Choose a section to edit…</option>{sections.map(([name])=><option key={name} value={name}>{label(name)}</option>)}</select></label><div className="mt-3 flex gap-3"><button type="button" onClick={()=>expand(true)} className="text-[11px] font-medium text-[#6c87b1] hover:underline">Expand all sections</button><button type="button" onClick={()=>expand(false)} className="text-[11px] font-medium text-[#6c87b1] hover:underline">Collapse all sections</button></div></div>
}
