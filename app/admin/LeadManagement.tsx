'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, Check, Inbox, RefreshCw, Search } from 'lucide-react'
import { leadStatuses, type Lead } from '@/lib/leads'
import LeadDialog from './LeadDialog'

type Filters = { q: string; status: string; source: string; kind: string; sort: string; range: string }
type Results = { items: Lead[]; total: number; pageSize: number; counts: { _id: string; count: number }[]; sources: string[] }
const defaults: Filters = { q: '', status: '', source: '', kind: '', sort: 'latest', range: 'all' }
const control = 'h-11 w-full min-w-0 rounded-xl border border-[#e0e6f0] bg-white px-3 text-sm text-[#34445e] outline-none transition focus:border-rose-300 focus:ring-2 focus:ring-rose-50'
const badges: Record<string, string> = { new: 'bg-[#edf4ff] text-[#467fc5]', contacted: 'bg-[#fff6e8] text-[#b18338]', qualified: 'bg-[#eef9f2] text-[#4f916d]', closed: 'bg-[#f3f0ff] text-[#8d75c7]' }

export default function LeadManagement({ initialFilters = {} }: { initialFilters?: Partial<Filters> }) {
  const router = useRouter()
  const [filters, setFilters] = useState<Filters>({ ...defaults, ...initialFilters })
  const [draft, setDraft] = useState<Filters>({ ...defaults, ...initialFilters })
  const [data, setData] = useState<Results | null>(null)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [revision, refresh] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState<Lead | null>(null)
  const [status, setStatus] = useState<Lead['status']>('new')
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true); setError('')
    fetch(`/api/admin/leads?${new URLSearchParams({ ...filters, page: String(page), pageSize: String(pageSize) })}`, { signal: controller.signal, cache: 'no-store' }).then(async response => {
      if (response.status === 401) { router.replace('/admin/login'); return }
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Unable to load leads.')
      setData(result)
    }).catch(error => { if (error.name !== 'AbortError') setError(error.message) }).finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [filters, page, pageSize, revision, router])

  function apply(event: React.FormEvent) { event.preventDefault(); setFilters({ ...draft }); setPage(1) }
  function reset() { setDraft({ ...defaults }); setFilters({ ...defaults }); setPage(1); setNotice('') }
  function setRange(range: string) { setDraft(current => ({ ...current, range })); setFilters(current => ({ ...current, range })); setPage(1) }
  function chooseStatus(value: string) { setDraft(current => ({ ...current, status: value })); setFilters(current => ({ ...current, status: value })); setPage(1) }
  function field(key: keyof Filters, value: string) { setDraft(current => ({ ...current, [key]: value })) }
  async function save(event: React.FormEvent) {
    event.preventDefault()
    if (!selected || saving) return
    setSaving(true); setSaveError('')
    try {
      const response = await fetch(`/api/admin/leads/${selected._id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status, notes }) })
      if (response.status === 401) { router.replace('/admin/login'); return }
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Unable to save changes.')
      setSelected(null); refresh(value => value + 1); setNotice('Lead updated successfully.')
    } catch (error) { setSaveError(error instanceof Error ? error.message : 'Unable to save changes.') }
    finally { setSaving(false) }
  }
  const total = data?.counts.reduce((sum, item) => sum + item.count, 0) || 0
  const cards = [{ label: 'Total enquiries', value: total, status: '' }, ...leadStatuses.map(value => ({ label: value === 'new' ? 'New enquiries' : value === 'contacted' ? 'Contacted leads' : value === 'qualified' ? 'Qualified leads' : 'Closed leads', value: data?.counts.find(item => item._id === value)?.count || 0, status: value }))]
  const pages = Math.max(1, Math.ceil((data?.total || 0) / pageSize))
  const rangeLabel = filters.range === 'all' ? 'all time' : filters.range === '24h' ? 'the last 24 hours' : `the last ${filters.range} days`

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-5">
        <div><h1 className="text-[28px] font-bold tracking-[-0.6px] text-[#28354b]">Lead management</h1><p className="mt-1 text-sm leading-relaxed text-[#74849d]">Find the right conversation, review each enquiry, and keep follow-ups moving.</p></div>
        <div className="flex flex-wrap items-center gap-2" aria-label="Submission date range">{[['all', 'All time'], ['24h', '24 hours'], ['7', '7 days'], ['30', '30 days']].map(([value, label]) => <button key={value} onClick={() => setRange(value)} aria-pressed={filters.range === value} className={`rounded-full border px-4 py-2.5 text-xs font-semibold transition-colors ${filters.range === value ? 'border-[#e51b46] bg-[#e51b46] text-white' : 'border-[#e2e7f1] bg-white text-[#586d8a] hover:border-rose-200 hover:bg-rose-50'}`}>{label}</button>)}<button aria-label="Refresh leads" onClick={() => refresh(value => value + 1)} disabled={loading} className="rounded-full border border-[#e2e7f1] bg-white p-2.5 text-[#7e8fa7] disabled:opacity-50"><RefreshCw size={15} className={loading ? 'animate-spin motion-reduce:animate-none' : ''} /></button></div>
      </div>

      <section aria-label="Lead statistics" className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">{cards.map(card => <button key={card.label} onClick={() => chooseStatus(card.status)} aria-pressed={filters.status === card.status} className={`flex min-h-[145px] flex-col justify-between rounded-[22px] border bg-white px-5 py-5 text-left transition-colors sm:min-h-[155px] ${filters.status === card.status ? 'border-[#f3bdcb] ring-1 ring-[#fff0f4]' : 'border-[#e1e7f2] hover:border-[#f3bdcb]'}`}><span className="text-[33px] leading-none font-bold tracking-[-1px] text-[#28354b]">{loading && !data ? '—' : card.value.toLocaleString('en-IN')}</span><span className="mt-6 text-sm font-medium text-[#75849d]">{card.label}</span></button>)}</section>

      <section aria-labelledby="lead-explorer-title" className="min-w-0 w-full overflow-hidden rounded-[24px] border border-[#e1e7f2] bg-white">
        <div className="px-5 pt-6 pb-6 sm:px-7">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><div><h2 id="lead-explorer-title" className="text-xl font-bold tracking-[-0.3px] text-[#28354b]">Lead explorer</h2><p className="mt-1.5 text-xs leading-relaxed text-[#8492a7]">Every enquiry in one place. Open a lead to view its full details and follow-up notes.</p></div><span className="rounded-full bg-[#f1f4f9] px-3 py-2 text-xs font-medium text-[#64748b]">{data?.total || 0} match · {pageSize} per page</span></div>
          <form onSubmit={apply} className="grid items-end gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(150px,1.4fr)_repeat(4,minmax(105px,1fr))_auto]">
            <label className="block min-w-0 text-xs font-semibold text-[#75849b]">Search leads<span className="relative mt-1 block"><Search size={15} className="pointer-events-none absolute top-3.5 left-3 text-[#a3afc0]" /><input aria-label="Search leads" type="search" maxLength={100} value={draft.q} onChange={event => field('q', event.target.value)} placeholder="Name, email, company…" className={`${control} pl-9`} /></span></label>
            <label className="block min-w-0 text-xs font-semibold text-[#75849b]">Status<select aria-label="Filter by status" value={draft.status} onChange={event => field('status', event.target.value)} className={`${control} mt-1 font-normal`}><option value="">All statuses</option>{leadStatuses.map(value => <option key={value} value={value}>{value.charAt(0).toUpperCase() + value.slice(1)}</option>)}</select></label>
            <label className="block min-w-0 text-xs font-semibold text-[#75849b]">Enquiry type<select aria-label="Filter by type" value={draft.kind} onChange={event => field('kind', event.target.value)} className={`${control} mt-1 font-normal`}><option value="">All types</option><option value="enquiry">Enquiries</option><option value="newsletter">Newsletter</option><option value="career">Careers</option></select></label>
            <label className="block min-w-0 text-xs font-semibold text-[#75849b]">Source page<select aria-label="Filter by source route" value={draft.source} onChange={event => field('source', event.target.value)} className={`${control} mt-1 font-normal`}><option value="">All pages</option>{data?.sources.map(source => <option key={source}>{source}</option>)}</select></label>
            <label className="block min-w-0 text-xs font-semibold text-[#75849b]">Sort by<select aria-label="Sort leads" value={draft.sort} onChange={event => field('sort', event.target.value)} className={`${control} mt-1 font-normal`}><option value="latest">Newest first</option><option value="oldest">Oldest first</option><option value="name">Contact name</option></select></label>
            <div className="flex gap-2"><button type="submit" className="h-11 rounded-xl bg-[#e51b46] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#c9183e]">Apply</button><button type="button" onClick={reset} className="h-11 rounded-xl border border-[#e1e7f2] px-3 text-sm font-medium text-[#64748b] hover:bg-slate-50">Reset</button></div>
          </form>
        </div>
        {notice && <div role="status" className="flex items-center gap-2 border-t border-emerald-100 bg-emerald-50/70 px-6 py-3 text-xs text-emerald-700"><Check size={15} />{notice}</div>}
        {error ? <div role="alert" className="border-t border-rose-100 bg-rose-50 px-6 py-8 text-sm text-rose-700">{error}<button onClick={() => refresh(value => value + 1)} className="ml-3 underline">Retry</button></div> : loading ? <div role="status" className="border-t border-[#edf1f7] px-6 py-16 text-center text-sm text-[#8a99af]">Loading leads…</div> : <div className="relative w-full max-w-full overflow-x-auto"><table className="w-full min-w-[760px] text-left"><thead className="border-y border-[#edf1f7] bg-[#f8faff] text-[11px] font-semibold uppercase tracking-[1.1px] text-[#7c8da7]"><tr>{['Contact', 'Received', 'Source page', 'Request & status', ''].map((title, i) => <th key={i} scope="col" className="px-6 py-4">{title || <span className="sr-only">Actions</span>}</th>)}</tr></thead><tbody>{data?.items.length ? data.items.map(lead => <tr key={lead._id} className="border-b border-[#edf1f7] transition-colors last:border-0 hover:bg-[#fdfbfc]"><td className="max-w-[250px] px-6 py-5"><p className="truncate text-sm font-semibold text-[#28354b]">{lead.name || 'Newsletter subscriber'}</p><p className="mt-1.5 truncate text-xs text-[#97a4b9]">{lead.email}</p>{lead.phone && <p className="mt-1 text-[11px] text-[#a7b2c3]">{lead.phone}</p>}</td><td className="whitespace-nowrap px-6 py-5"><p className="text-sm font-medium text-[#43536d]">{new Date(lead.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })}</p><p className="mt-1.5 text-xs text-[#a0adc0]">India Standard Time</p></td><td className="max-w-[230px] px-6 py-5"><a href={lead.sourceRoute} target="_blank" rel="noreferrer" className="block truncate text-sm text-[#596b86] hover:text-[#df3b63] hover:underline">{lead.sourceRoute}</a><p className="mt-1.5 truncate text-xs text-[#a0adc0]">{lead.service || lead.technology || lead.company || 'Website enquiry'}</p></td><td className="px-6 py-5"><div className="flex flex-wrap items-center gap-2"><span className={`rounded-full px-2.5 py-1.5 text-[11px] font-medium capitalize ${badges[lead.status]}`}>{lead.status}</span><span className="rounded-full bg-[#f5f2ff] px-2.5 py-1.5 text-[11px] font-medium capitalize text-[#8a78ba]">{lead.kind}</span></div></td><td className="px-5 py-5"><button aria-label="View details" title={`View ${lead.name || lead.email}`} onClick={() => { setSelected(lead); setStatus(lead.status); setNotes(lead.notes || ''); setSaveError('') }} className="grid size-9 place-items-center rounded-xl text-[#a1aec3] hover:bg-rose-50 hover:text-[#e11d48]"><ArrowRight size={19} /></button></td></tr>) : <tr><td colSpan={5} className="px-6 py-16 text-center"><Inbox size={27} className="mx-auto text-[#c1cbda]" /><p className="mt-4 text-sm font-medium text-[#78889f]">{Object.entries(filters).some(([key, value]) => key !== 'sort' && key !== 'range' && value) ? 'No enquiries match your filters.' : 'No enquiries received yet.'}</p><p className="mt-2 text-xs text-[#a0adc0]">Showing submissions from {rangeLabel}.</p></td></tr>}</tbody></table></div>}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#edf1f7] px-5 py-4 text-xs text-[#8b9ab0] sm:px-7"><div className="flex flex-wrap items-center gap-4"><span>{data?.total ? (page - 1) * pageSize + 1 : 0}–{Math.min(page * pageSize, data?.total || 0)} of {data?.total || 0} matching leads</span><label className="flex items-center gap-2">Rows per page<select aria-label="Rows per page" value={pageSize} onChange={event => { setPageSize(Number(event.target.value)); setPage(1) }} className="rounded-lg border border-[#e1e7f2] bg-white px-2 py-2 text-xs text-[#64748b]">{[10, 20, 50].map(size => <option key={size}>{size}</option>)}</select></label></div><nav aria-label="Lead pagination" className="flex max-w-full flex-wrap items-center gap-1"><button disabled={loading || page <= 1} onClick={() => setPage(value => value - 1)} className="rounded-lg border border-[#e1e7f2] px-3 py-2 text-xs text-[#64748b] disabled:opacity-40">Previous</button>{Array.from({ length: Math.min(5, pages) }, (_, i) => Math.min(Math.max(1, page - 2), Math.max(1, pages - 4)) + i).map(number => <button key={number} aria-label={`Page ${number}`} aria-current={page === number ? 'page' : undefined} disabled={loading} onClick={() => setPage(number)} className={`grid size-8 place-items-center rounded-lg text-xs ${page === number ? 'bg-[#fff0f3] font-semibold text-[#e11d48]' : 'text-[#95a4ba] hover:bg-slate-50'}`}>{number}</button>)}<button disabled={loading || page >= pages} onClick={() => setPage(value => value + 1)} className="rounded-lg border border-[#e1e7f2] px-3 py-2 text-xs text-[#64748b] disabled:opacity-40">Next</button></nav></div>
      </section>
      {selected && <LeadDialog lead={selected} status={status} setStatus={setStatus} notes={notes} setNotes={setNotes} saving={saving} error={saveError} onSave={save} onClose={() => setSelected(null)} />}
    </>
  )
}
