'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { ArrowUpRight, ChevronRight, LayoutDashboard, LogOut, Menu, PanelLeftClose, ShieldCheck, Users, X } from 'lucide-react'
import BrandLogo from '@/components/BrandLogo'

const pages = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/leads', label: 'Lead management', icon: Users },
]

export default function AdminShell({ children, email }: { children: React.ReactNode; email: string }) {
  const path = usePathname()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const title = path.startsWith('/admin/leads') ? 'Lead management' : 'Dashboard'
  useEffect(() => {
    if (!open) return
    const close = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false) }
    document.addEventListener('keydown', close)
    return () => document.removeEventListener('keydown', close)
  }, [open])
  async function logout() {
    if (busy) return
    setBusy(true); setError('')
    try {
      const response = await fetch('/api/admin/logout', { method: 'POST' })
      if (!response.ok) throw new Error('Unable to sign out. Please try again.')
      router.replace('/admin/login'); router.refresh()
    } catch (error) { setError(error instanceof Error ? error.message : 'Unable to sign out.') }
    finally { setBusy(false) }
  }
  return (
    <div className="min-h-svh bg-[#f7f9fc] font-[family-name:var(--font-outfit)] text-[#26334d]">
      {open && <button onClick={() => setOpen(false)} aria-label="Close navigation overlay" className="fixed inset-0 z-40 bg-slate-900/25 backdrop-blur-[2px] lg:hidden" />}
      <aside id="admin-sidebar" aria-label="Admin sidebar" className={`fixed inset-y-0 left-0 z-50 flex w-[248px] flex-col border-r border-[#e8edf4] bg-white px-5 py-7 transition-transform motion-reduce:transition-none lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between px-1 [&_a>span:last-child]:hidden"><BrandLogo admin /><button onClick={() => setOpen(false)} aria-label="Close navigation" className="rounded-lg p-2 text-slate-400 hover:bg-slate-50 lg:hidden"><X size={19} /></button></div>
        <div className="mx-2 mt-6 rounded-xl border border-[#edf0f7] bg-[#f8faff] px-3 py-3"><p className="text-[11px] font-medium text-slate-400">Your workspace</p><div className="mt-1 flex items-center justify-between"><span className="text-[13px] font-medium text-[#33496c]">Digitonix administration</span><span className="size-1.5 rounded-full bg-emerald-400" /></div></div>
        <p className="mb-3 mt-9 px-3 text-[9px] font-semibold uppercase tracking-[1.7px] text-[#a0acbd]">Workspace</p>
        <nav aria-label="Main navigation" className="space-y-1.5">{pages.map(({ href, label, icon: Icon }) => {
          const active = path === href
          return <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={active ? 'page' : undefined} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-medium transition-colors ${active ? 'bg-[#edf3ff] text-[#4269af]' : 'text-[#7b879c] hover:bg-slate-50 hover:text-[#354b6b]'}`}><Icon size={18} strokeWidth={1.7} />{label}{active && <span className="ml-auto size-1.5 rounded-full bg-[#668bd0]" />}</Link>
        })}</nav>
        <div className="mt-auto pt-10">
          <div className="rounded-2xl bg-[#f6f8fc] p-4"><ShieldCheck size={21} className="text-[#8a9ec2]" /><p className="mt-3 text-xs font-medium text-[#536683]">A little follow-up goes a long way.</p><p className="mt-2 text-[11px] leading-relaxed text-[#9aa6b8]">Keep your newest enquiries moving with a thoughtful first response.</p><Link href="/admin/leads?status=new" onClick={() => setOpen(false)} className="mt-4 flex items-center gap-1 text-[11px] font-medium text-[#6685b6]">Review new leads <ChevronRight size={13} /></Link></div>
          <a href="/" target="_blank" rel="noreferrer" className="mt-5 flex items-center justify-between rounded-lg px-3 py-2 text-xs text-[#8a97aa] hover:bg-slate-50">Visit website <ArrowUpRight size={15} /></a>
          <button disabled={busy} onClick={logout} className="mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-xs text-[#8a97aa] hover:bg-rose-50 hover:text-rose-500 disabled:opacity-50"><LogOut size={16} />{busy ? 'Signing out…' : 'Sign out'}</button>
        </div>
      </aside>
      <div className="min-w-0 lg:pl-[248px]">
        <header className="flex h-[82px] items-center justify-between gap-4 border-b border-[#e8edf4] bg-white/90 px-5 sm:px-8">
          <div className="flex min-w-0 items-center gap-3"><button onClick={() => setOpen(true)} aria-label="Open navigation" aria-controls="admin-sidebar" aria-expanded={open} className="rounded-lg p-2 text-slate-500 hover:bg-slate-50 lg:hidden"><Menu size={20} /></button><PanelLeftClose size={17} className="hidden text-[#a3afc0] lg:block" /><span className="hidden text-xs text-[#a3afc0] sm:inline">Workspace</span><ChevronRight size={13} className="hidden text-[#bac3d0] sm:block" /><span className="truncate text-xs font-medium text-[#53647e]">{title}</span></div>
          <div className="flex min-w-0 items-center gap-3"><div className="hidden text-right sm:block"><p className="text-xs font-medium text-[#53647e]">Administrator</p><p className="mt-0.5 text-[10px] text-[#9aa7ba]">{email}</p></div><span className="grid size-9 shrink-0 place-items-center rounded-full border border-[#e2e9f7] bg-[#edf3ff] text-xs font-medium text-[#6b88bb]">AD</span></div>
        </header>
        <div className="border-b border-[#e8edf4] bg-white px-5 sm:px-8"><nav aria-label="Workspace tabs" className="flex gap-7">{pages.map(({ href, label, icon: Icon }) => <Link key={href} href={href} aria-current={path === href ? 'page' : undefined} className={`flex items-center gap-2 border-b-2 py-4 text-xs transition-colors ${path === href ? 'border-[#7999d2] font-medium text-[#5075b7]' : 'border-transparent text-[#a0aabd] hover:text-slate-600'}`}><Icon size={15} />{label}</Link>)}</nav></div>
        {error && <p role="alert" className="mx-5 mt-5 rounded-xl bg-rose-50 p-4 text-xs text-rose-700">{error}</p>}
        <main className="mx-auto max-w-[1500px] px-5 py-8 sm:px-8 lg:py-9">{children}</main>
        <footer className="flex flex-wrap justify-between gap-2 px-5 pb-6 pt-3 text-[10px] text-[#a6b0c0] sm:px-8"><span>Digitonix · Your opportunities, thoughtfully managed.</span><span>Admin workspace</span></footer>
      </div>
    </div>
  )
}
