'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowDownToLine, ArrowRight, CalendarDays, CheckCheck, ChevronRight, Clock3, Inbox, RefreshCw, Sparkles, Users } from 'lucide-react'
import type { Lead } from '@/lib/leads'

type Group = { _id: string; count: number }
type Overview = { total: number; today: number; week: number; counts: Group[]; sources: Group[]; kinds: Group[]; daily: { date: string; count: number }[]; latest: Lead[]; generatedAt: string }
const colors: Record<string, string> = { new: 'bg-[#eaf1ff] text-[#6385bd]', contacted: 'bg-[#fff4e7] text-[#bc9564]', qualified: 'bg-[#eaf7f0] text-[#74a58a]', closed: 'bg-[#f0eef9] text-[#9483bc]' }

export default function OverviewDashboard() {
  const router = useRouter()
  const [data, setData] = useState<Overview | null>(null)
  const [greeting, setGreeting] = useState('Welcome back')
  const [date, setDate] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [revision, refresh] = useState(0)
  useEffect(() => {
    const now = new Date()
    const hour = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', hourCycle: 'h23' }).format(now))
    setGreeting(hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening')
    setDate(new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(now))
  }, [])
  useEffect(() => {
    const controller = new AbortController()
    setLoading(true); setError('')
    fetch('/api/admin/overview', { cache: 'no-store', signal: controller.signal }).then(async response => {
      if (response.status === 401) { router.replace('/admin/login'); return }
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Unable to load the overview.')
      setData(result)
    }).catch(error => { if (error.name !== 'AbortError') setError(error.message) }).finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [revision, router])
  const count = (status: string) => data?.counts.find(item => item._id === status)?.count || 0
  const metrics = [
    { title: 'Total leads', value: data?.total, note: 'All enquiries in your workspace', icon: Users, tone: 'bg-[#edf3ff] text-[#7898cc]', href: '/admin/leads' },
    { title: 'Awaiting a response', value: count('new'), note: 'New leads ready for your attention', icon: Inbox, tone: 'bg-[#fff3e8] text-[#c4a078]', href: '/admin/leads?status=new' },
    { title: 'Received today', value: data?.today, note: 'Since midnight · India Standard Time', icon: ArrowDownToLine, tone: 'bg-[#edf8f2] text-[#85ad97]', href: '/admin/leads' },
    { title: 'Qualified leads', value: count('qualified'), note: `${data?.total ? Math.round(count('qualified') / data.total * 100) : 0}% of all received leads`, icon: CheckCheck, tone: 'bg-[#f1eefb] text-[#a08bc8]', href: '/admin/leads?status=qualified' },
  ]
  const maximum = Math.max(1, ...data?.daily.map(item => item.count) || [1])
  return (
    <>
      <div className="mb-7 flex flex-wrap items-start justify-between gap-4">
        <div><p className="mb-2 text-[10px] font-medium uppercase tracking-[1.8px] text-[#9aa9bf]">Your daily overview</p><h1 className="text-[25px] font-medium tracking-[-0.6px] text-[#34445e] sm:text-[28px]">{greeting}, Admin <span className="ml-1 inline-block text-xl" aria-hidden="true">☀️</span></h1><p className="mt-2 text-xs leading-relaxed text-[#99a5b8]">Here’s what’s happening with your enquiries. Let’s make a few good connections today.</p></div>
        <div className="flex items-center gap-3"><span className="hidden items-center gap-2 rounded-xl border border-[#e6ecf4] bg-white px-3 py-2.5 text-[11px] text-[#8f9eb4] sm:flex"><CalendarDays size={14} />{date}</span><button onClick={() => refresh(value => value + 1)} aria-label="Refresh dashboard" disabled={loading} className="rounded-xl border border-[#e6ecf4] bg-white p-2.5 text-[#8c9db5] hover:bg-slate-50 disabled:opacity-50"><RefreshCw size={15} className={loading ? 'animate-spin motion-reduce:animate-none' : ''} /></button></div>
      </div>
      {error && <div role="alert" className="mb-5 flex items-center justify-between rounded-xl border border-rose-100 bg-rose-50 p-4 text-xs text-rose-600">{error}<button onClick={() => refresh(value => value + 1)} className="underline">Retry</button></div>}
      <section aria-label="Lead statistics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{metrics.map(({ title, value, note, icon: Icon, tone, href }) => <Link key={title} href={href} className="rounded-2xl border border-[#e7edf5] bg-white p-5 transition-shadow hover:shadow-[0_5px_20px_#435f8a06]"><div className="flex items-center justify-between"><span className="text-xs text-[#8b9ab0]">{title}</span><span className={`grid size-9 place-items-center rounded-xl ${tone}`}><Icon size={17} strokeWidth={1.6} /></span></div><p className="mt-3 text-[30px] font-medium tracking-[-1px] text-[#3d506f]">{loading && !data ? '—' : value ?? 0}</p><p className="mt-2 text-[10px] leading-relaxed text-[#a2aec0]">{note}</p></Link>)}</section>
      {loading && !data && <p role="status" className="sr-only">Loading dashboard…</p>}
      <div className="mt-6 grid gap-5 xl:grid-cols-[1.55fr_1fr]">
        <section className="rounded-2xl border border-[#e7edf5] bg-white p-5 sm:p-6"><div className="flex items-start justify-between gap-3"><div><h2 className="text-sm font-medium text-[#536681]">Enquiry activity</h2><p className="mt-1.5 text-[11px] text-[#a0adbf]">A little perspective on your last seven days.</p></div><span className="rounded-lg bg-[#f6f8fc] px-2.5 py-1.5 text-[10px] text-[#99a8bf]">Last 7 days</span></div><div className="mt-5 flex items-end gap-2"><span className="text-2xl font-medium text-[#566d91]">{data?.week ?? '—'}</span><span className="pb-1 text-[10px] text-[#a4b1c2]">enquiries received</span></div><div aria-label="Daily enquiries over the last seven days" className="mt-6 flex h-[155px] items-end justify-between gap-3 border-b border-dashed border-[#e9eef6] px-1 pb-0">{(data?.daily || Array.from({ length: 7 }, (_, i) => ({ date: '', count: 0 }))).map((item, i) => <div key={item.date || i} className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end" title={`${item.date}: ${item.count} enquiries`}><span className="mb-2 text-[10px] text-[#9cb0cf]">{item.count || ''}</span><div className={`w-full max-w-[36px] rounded-t-lg transition-colors ${i === 6 ? 'bg-[#aec6ef]' : 'bg-[#dfe9fa] group-hover:bg-[#c9daf6]'}`} style={{ height: item.count ? `${Math.max(7, item.count / maximum * 110)}px` : '3px' }} /></div>)}</div><div className="mt-3 flex justify-between gap-3 px-1">{(data?.daily || []).map(item => <span key={item.date} className="min-w-0 flex-1 text-center text-[10px] text-[#a2afc1]">{new Date(`${item.date}T12:00:00+05:30`).toLocaleDateString('en-IN', { weekday: 'short', timeZone: 'Asia/Kolkata' })}</span>)}</div>{data && data.week === 0 && <p className="mt-4 text-[10px] text-[#afbac9]">New submissions will appear in your activity chart.</p>}</section>
        <section className="rounded-2xl border border-[#e7edf5] bg-white p-5 sm:p-6"><h2 className="text-sm font-medium text-[#536681]">A clear view of your pipeline</h2><p className="mt-1.5 text-[11px] text-[#a0adbf]">Every stage is a step toward a connection.</p><div className="mt-7 space-y-5">{['new', 'contacted', 'qualified', 'closed'].map(status => <Link key={status} href={`/admin/leads?status=${status}`} className="group block"><div className="mb-2 flex items-center justify-between text-[11px]"><span className="capitalize text-[#8595ae]">{status}</span><span className="text-[#9aabc1]">{count(status)} <span className="ml-1 text-[#c0c9d5]">leads</span></span></div><div className="h-1.5 rounded-full bg-[#f3f6fa]"><div className={`h-full rounded-full ${status === 'new' ? 'bg-[#b8ccef]' : status === 'contacted' ? 'bg-[#edd4b5]' : status === 'qualified' ? 'bg-[#b5d9c6]' : 'bg-[#d6ccef]'}`} style={{ width: `${data?.total ? count(status) / data.total * 100 : 0}%` }} /></div></Link>)}</div><Link href="/admin/leads" className="mt-7 inline-flex items-center gap-1 text-[11px] text-[#8fa7cc]">Manage your leads <ArrowRight size={13} /></Link></section>
      </div>
      <div className="mt-6 grid items-start gap-5 xl:grid-cols-[1.55fr_1fr]">
        <section className="overflow-hidden rounded-2xl border border-[#e7edf5] bg-white"><div className="flex items-center justify-between gap-3 border-b border-[#f0f3f8] px-5 py-5 sm:px-6"><div><h2 className="text-sm font-medium text-[#536681]">The latest hellos</h2><p className="mt-1.5 text-[11px] text-[#a0adbf]">Your five most recent enquiries.</p></div><Link href="/admin/leads" className="flex shrink-0 items-center gap-1 text-[11px] text-[#8aa4cd]">View all <ChevronRight size={13} /></Link></div>{data?.latest.length ? <div className="divide-y divide-[#f0f3f8]">{data.latest.map(lead => <Link key={lead._id} href={`/admin/leads?q=${encodeURIComponent(lead.email)}`} className="flex items-center gap-3 px-5 py-4 transition-colors hover:bg-[#fafbfe] sm:px-6"><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#f1f5fc] text-xs font-medium text-[#97acd0]">{(lead.name || lead.email).slice(0, 2).toUpperCase()}</span><div className="min-w-0 flex-1"><p className="truncate text-xs text-[#657792]">{lead.name || 'Newsletter subscriber'}</p><p className="mt-1 truncate text-[10px] text-[#a0aec1]">{lead.sourceRoute}</p></div><span className={`rounded-full px-2 py-1 text-[9px] capitalize ${colors[lead.status]}`}>{lead.status}</span><span className="hidden text-[10px] text-[#a5b2c3] sm:inline">{new Date(lead.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' })}</span></Link>)}</div> : <div className="flex flex-col items-center px-6 py-12 text-center"><span className="grid size-11 place-items-center rounded-2xl bg-[#f4f7fc] text-[#b3c1d7]"><Inbox size={21} /></span><p className="mt-4 text-xs text-[#94a4bb]">A fresh start for new opportunities.</p><p className="mt-2 text-[10px] text-[#b0bbcc]">Your latest enquiries will appear here.</p></div>}</section>
        <div className="space-y-5"><section className="rounded-2xl border border-[#e7edf5] bg-white p-5 sm:p-6"><h2 className="text-sm font-medium text-[#536681]">Where connections begin</h2><p className="mt-1.5 text-[11px] text-[#a0adbf]">Top pages bringing people your way.</p><div className="mt-5 space-y-4">{data?.sources.length ? data.sources.map(source => <Link key={source._id} href={`/admin/leads?source=${encodeURIComponent(source._id)}`} className="flex items-center gap-3 text-[11px]"><span className="size-1.5 shrink-0 rounded-full bg-[#bacdeb]" /><span className="min-w-0 flex-1 truncate text-[#8d9eb6]">{source._id}</span><span className="rounded-md bg-[#f5f7fc] px-2 py-1 text-[#97a9c2]">{source.count}</span></Link>) : <p className="py-3 text-[11px] text-[#a9b5c7]">Source pages will appear with your first enquiry.</p>}</div></section><div className="flex items-start gap-3 rounded-2xl border border-[#e7edf5] bg-[#eff4fd] p-5"><Sparkles size={19} className="mt-0.5 shrink-0 text-[#9bb3d8]" /><div><h3 className="text-xs font-medium text-[#7f98bf]">A thoughtful next step</h3><p className="mt-2 text-[11px] leading-relaxed text-[#9bacc6]">{count('new') ? `You have ${count('new')} new ${count('new') === 1 ? 'enquiry' : 'enquiries'} waiting. A personal response is a great place to start.` : 'You’re all caught up on new enquiries. Keep an eye on your workspace for the next opportunity.'}</p><Link href="/admin/leads?status=new" className="mt-3 inline-flex items-center gap-1 text-[10px] font-medium text-[#7e9cc9]">Review new leads <ArrowRight size={12} /></Link></div></div></div>
      </div>
      <p className="mt-5 flex items-center gap-1.5 text-[9px] text-[#b0bac9]"><Clock3 size={11} />Dates and daily totals use India Standard Time.</p>
    </>
  )
}
