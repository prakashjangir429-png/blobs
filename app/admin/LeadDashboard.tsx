'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { RefreshCw } from 'lucide-react'
import { leadStatuses, type Lead } from '@/lib/leads'

type Results = { items: Lead[]; total: number; pageSize: number; counts: { _id: string; count: number }[]; sources: string[] }
const control = 'rounded-xl border border-[#e2e9f3] bg-white px-3 py-2.5 text-xs text-[#8b9bb2] outline-none focus:border-[#a1b9de] focus:ring-2 focus:ring-[#edf3fd]'
const badges: Record<string, string> = { new: 'bg-blue-100 text-blue-800', contacted: 'bg-amber-100 text-amber-900', qualified: 'bg-green-100 text-green-800', closed: 'bg-slate-200 text-slate-700' }

export default function LeadDashboard({ initialFilters = {} }: { initialFilters?: Partial<Record<'q' | 'status' | 'source' | 'kind', string>> }) {
  const router = useRouter()
  const [data, setData] = useState<Results | null>(null)
  const [filters, setFilters] = useState({ q: '', status: '', source: '', kind: '', ...initialFilters })
  const [search, setSearch] = useState(initialFilters.q || '')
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
    const timer = setTimeout(() => { setFilters(value => ({ ...value, q: search })); setPage(1) }, 350)
    return () => clearTimeout(timer)
  }, [search])
  useEffect(() => {
    const controller = new AbortController()
    setLoading(true); setError('')
    fetch(`/api/admin/leads?${new URLSearchParams({ ...filters, page: String(page), pageSize: String(pageSize) })}`, { signal: controller.signal, cache: 'no-store' }).then(async response => {
      if (response.status === 401) { router.replace('/admin/login'); return }
      const result = await response.json()
      if (!response.ok) throw new Error(result.error)
      setData(result)
    }).catch(error => { if (error.name !== 'AbortError') setError(error.message || 'Unable to load leads.') }).finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [filters, page, pageSize, revision, router])

  async function save(event: React.FormEvent) {
    event.preventDefault()
    if (!selected || saving) return
    setSaving(true); setSaveError('')
    try {
      const response = await fetch(`/api/admin/leads/${selected._id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status, notes }) })
      if (response.status === 401) { router.replace('/admin/login'); return }
      const result = await response.json()
      if (!response.ok) throw new Error(result.error)
      setSelected(null); refresh(value => value + 1); setNotice('Lead updated successfully.')
    } catch (error) { setSaveError(error instanceof Error ? error.message : 'Unable to save changes.') }
    finally { setSaving(false) }
  }
  function filter(key: keyof typeof filters, value: string) { setFilters(current => ({ ...current, [key]: value })); setPage(1) }
  const pages = Math.max(1, Math.ceil((data?.total || 0) / pageSize))
  return <>
    <div><div className="flex items-start justify-between gap-4"><div><p className="text-[10px] font-medium uppercase tracking-[1.8px] text-[#a0adc1]">Lead management</p><h1 className="mt-2 text-[26px] font-medium tracking-[-0.5px] text-[#40536e]">Your enquiries, in one place</h1><p className="mt-2 text-xs text-[#99a8bd]">Track who reached out, where they came from, and what happens next.</p></div><button onClick={() => refresh(value => value + 1)} className={`${control} flex items-center gap-2`}><RefreshCw size={13} />Refresh</button></div>
      <div className="my-6 grid grid-cols-2 gap-3 md:grid-cols-4">{leadStatuses.map(value => <button key={value} onClick={() => filter('status', filters.status === value ? '' : value)} className={`rounded-2xl border bg-white p-4 text-left ${filters.status === value ? 'border-[#a9bfdf] bg-[#f0f5ff] ring-1 ring-[#dce7f7]' : 'border-[#e7edf5]'}`}><span className="text-[11px] capitalize text-[#95a5bd]">{value}</span><p className="mt-2 text-2xl font-medium text-[#7086a7]">{data?.counts.find(item => item._id === value)?.count || 0}</p></button>)}</div>
      <div className="flex flex-wrap gap-3 rounded-t-2xl border border-[#e7edf5] bg-white p-4"><input aria-label="Search leads" type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search name, email, company…" className={`${control} min-w-0 w-full flex-auto sm:w-auto sm:min-w-48 sm:flex-1`} /><select aria-label="Filter by status" value={filters.status} onChange={event => filter('status', event.target.value)} className={control}><option value="">All statuses</option>{leadStatuses.map(value => <option key={value} value={value}>{value}</option>)}</select><select aria-label="Filter by type" value={filters.kind} onChange={event => filter('kind', event.target.value)} className={control}><option value="">All types</option><option value="enquiry">Enquiries</option><option value="newsletter">Newsletter</option><option value="career">Careers</option></select><select aria-label="Filter by source route" value={filters.source} onChange={event => filter('source', event.target.value)} className={`${control} max-w-64`}><option value="">All page routes</option>{data?.sources.map(source => <option key={source}>{source}</option>)}</select></div>
      {notice && <p role="status" className="bg-green-50 p-4 text-green-800">{notice}</p>}
      {error ? <div role="alert" className="border border-red-200 bg-red-50 p-6 text-red-800">{error} <button onClick={() => refresh(value => value + 1)} className="ml-3 underline">Retry</button></div> : loading ? <p role="status" className="border bg-white p-12 text-center text-[#9aaac0]">Loading leads…</p> : <div className="overflow-x-auto border-x border-[#e7edf5] bg-white"><table className="w-full text-left text-xs text-[#8192ac]"><thead className="bg-[#f8faff] text-[9px] font-medium uppercase tracking-wide text-[#a0aec4]"><tr>{['Contact', 'Request', 'Received from', 'Received at', 'Status', 'Action'].map(title => <th key={title} className="whitespace-nowrap px-5 py-4">{title}</th>)}</tr></thead><tbody>{data?.items.length ? data.items.map(lead => <tr key={lead._id} className="border-t border-slate-100 hover:bg-slate-50"><td className="px-5 py-5"><p className="font-medium text-[#657a9a]">{lead.name || 'Newsletter subscriber'}</p><p className="mt-1 text-[#9aaac0]">{lead.email}</p><p className="text-[#9aaac0]">{lead.phone}</p></td><td className="max-w-56 px-5 py-5"><p className="capitalize">{lead.kind}</p><p className="mt-1 truncate text-[#9aaac0]">{lead.service || lead.technology || lead.subject || 'General enquiry'}</p></td><td className="max-w-60 px-5 py-5"><a href={lead.sourceRoute} target="_blank" rel="noreferrer" className="break-all font-normal text-[#8fa8cf] hover:underline">{lead.sourceRoute}</a></td><td className="whitespace-nowrap px-5 py-5 text-[#9aaac0]">{new Date(lead.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' })}<span className="block text-xs">India Standard Time</span></td><td className="px-5 py-5"><span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${badges[lead.status]}`}>{lead.status}</span></td><td className="px-5 py-5"><button className="whitespace-nowrap font-medium text-[#86a1ca] hover:underline" onClick={() => { setSelected(lead); setStatus(lead.status); setNotes(lead.notes || ''); setSaveError('') }}>View details</button></td></tr>) : <tr><td colSpan={6} className="p-14 text-center text-[#9aaac0]">{Object.values(filters).some(Boolean) ? 'No leads match these filters.' : 'No enquiries yet. New submissions will appear here.'}</td></tr>}</tbody></table></div>}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-b-2xl border border-[#e7edf5] bg-white px-4 py-4 text-[11px] text-[#9aaac0]">
        <div className="flex flex-wrap items-center gap-3"><span>{data?.total ? (page - 1) * pageSize + 1 : 0}–{Math.min(page * pageSize, data?.total || 0)} of {data?.total || 0} matching leads</span><label className="flex items-center gap-2">Rows per page<select aria-label="Rows per page" value={pageSize} onChange={event => { setPageSize(Number(event.target.value)); setPage(1) }} className={control}>{[10, 20, 50].map(size => <option key={size}>{size}</option>)}</select></label></div>
        <nav aria-label="Lead pagination" className="flex items-center gap-1.5"><button disabled={loading || page <= 1} onClick={() => setPage(value => value - 1)} className={`${control} disabled:opacity-40`}>Previous</button>{Array.from({ length: Math.min(5, pages) }, (_, i) => Math.min(Math.max(1, page - 2), Math.max(1, pages - 4)) + i).map(number => <button key={number} aria-label={`Page ${number}`} aria-current={page === number ? 'page' : undefined} disabled={loading} onClick={() => setPage(number)} className={`grid size-8 place-items-center rounded-lg text-xs ${page === number ? 'bg-[#eaf1ff] font-medium text-[#7799cf]' : 'text-[#a2b0c4] hover:bg-slate-50'}`}>{number}</button>)}<button disabled={loading || page >= pages} onClick={() => setPage(value => value + 1)} className={`${control} disabled:opacity-40`}>Next</button></nav>
      </div>
    </div>
    {selected && <LeadDialog lead={selected} status={status} setStatus={setStatus} notes={notes} setNotes={setNotes} saving={saving} error={saveError} onSave={save} onClose={() => setSelected(null)} />}
  </>
}

function LeadDialog({ lead, status, setStatus, notes, setNotes, saving, error, onSave, onClose }: { lead: Lead; status: Lead['status']; setStatus: (value: Lead['status']) => void; notes: string; setNotes: (value: string) => void; saving: boolean; error: string; onSave: (event: React.FormEvent) => void; onClose: () => void }) {
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    const dialog = document.getElementById('lead-dialog') as HTMLDialogElement
    dialog.showModal()
    return () => { dialog.close(); previous?.focus() }
  }, [])
  return <dialog id="lead-dialog" onCancel={event => { event.preventDefault(); if (!saving) onClose() }} aria-labelledby="lead-dialog-title" className="m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-3xl bg-white p-7 text-slate-900 shadow-2xl backdrop:bg-slate-950/50"><div className="flex items-center justify-between"><h2 id="lead-dialog-title" className="text-2xl font-bold">{lead.name || 'Newsletter subscriber'}</h2><button disabled={saving} onClick={onClose} className={control}>Close</button></div><p className="mt-2 text-sm text-[#9aaac0]">Lead ID: {lead._id}</p><dl className="my-6 grid gap-4 sm:grid-cols-2">{[['Email', lead.email], ['Phone', lead.phone], ['Company', lead.company], ['Service', lead.service], ['Technology', lead.technology], ['Budget', lead.budget], ['Timeline', lead.timeline], ['Project type', lead.projectType], ['Subject', lead.subject], ['Source route', lead.sourceRoute], ['Page title', lead.sourceTitle], ['Type', lead.kind]].map(([label, value]) => value && <div key={label}><dt className="text-xs font-bold uppercase text-[#9aaac0]">{label}</dt><dd className="mt-1 break-words whitespace-pre-wrap text-sm">{value}</dd></div>)}</dl><h3 className="text-sm font-bold text-[#9aaac0]">MESSAGE</h3><p className="mt-2 whitespace-pre-wrap break-words rounded-xl bg-slate-50 p-4 text-sm">{lead.message || 'No message provided.'}</p><form onSubmit={onSave} className="mt-6 space-y-4"><label className="block text-sm font-semibold">Status<select aria-label="Status" value={status} onChange={event => setStatus(event.target.value as Lead['status'])} className={`${control} mt-2 block w-full`}>{leadStatuses.map(value => <option key={value}>{value}</option>)}</select></label><label className="block text-sm font-semibold">Internal notes<textarea aria-label="Internal notes" value={notes} onChange={event => setNotes(event.target.value)} maxLength={5000} rows={4} className={`${control} mt-2 block w-full`} placeholder="Follow-up details, next steps…" /></label>{error && <p role="alert" className="text-sm text-red-700">{error}</p>}<button disabled={saving} className="w-full rounded-xl bg-blue-900 py-3 font-semibold text-white disabled:opacity-50">{saving ? 'Saving…' : 'Save changes'}</button></form></dialog>
}
