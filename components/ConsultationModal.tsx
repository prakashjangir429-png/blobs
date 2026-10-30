'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, CheckCircle2, Layers3, LoaderCircle, Mail, MapPin, Monitor, Phone, Send, Sparkles, UserRound, X } from 'lucide-react'
import { submitLead } from '@/lib/submit-lead'

export type ConsultationModalProps = { isOpen: boolean; onClose: () => void; title?: string; buttonText?: string }
export default function ConsultationModal({ isOpen, onClose, title = 'Book Your Free Consultation', buttonText = 'Book Consultation' }: ConsultationModalProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [mounted, setMounted] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  useEffect(() => setMounted(true), [])
  useEffect(() => {
    if (!mounted || !isOpen) return
    const element = dialog.current
    const previous = document.activeElement as HTMLElement | null
    const previousOverflow = document.body.style.overflow
    element?.showModal(); document.body.style.overflow = 'hidden'
    return () => { element?.close(); document.body.style.overflow = previousOverflow; previous?.focus() }
  }, [isOpen, mounted])
  async function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    setBusy(true); setError('')
    try {
      await submitLead({ ...Object.fromEntries(new FormData(form)), kind: 'enquiry', subject: 'Website consultation popup' })
      form.reset(); setSuccess(true)
    } catch (error) { setError(error instanceof Error ? error.message : 'Unable to send. Please try again.') }
    finally { setBusy(false) }
  }
  if (!mounted || !isOpen) return null
  const inputClass = 'h-[52px] w-full min-w-0 rounded-[17px] border border-[#ffbfab] bg-white pr-4 pl-11 text-sm text-[#30435e] outline-none transition placeholder:text-[#a1adbf] focus:border-[#ff794e] focus:ring-3 focus:ring-orange-50'
  return createPortal(
    <dialog ref={dialog} aria-labelledby="consultation-title" onCancel={event => { event.preventDefault(); if (!busy) onClose() }} onClick={event => { if (event.target === event.currentTarget && !busy) onClose() }} className="fixed inset-0 m-auto max-h-[calc(100svh-32px)] w-[calc(100%-32px)] max-w-[1080px] overflow-y-auto rounded-[28px] border-0 bg-white p-0 text-[#26364d] shadow-[0_30px_100px_#0f172a30] backdrop:bg-slate-950/40">
      <div className="relative grid lg:grid-cols-[0.72fr_1.08fr]">
        <button onClick={onClose} disabled={busy} aria-label="Close consultation" className="absolute top-4 right-4 z-10 grid size-10 place-items-center rounded-full border border-slate-100 bg-white text-[#63748f] shadow-sm hover:bg-slate-50 disabled:opacity-50"><X size={19} /></button>
        <aside className="relative overflow-hidden bg-[linear-gradient(135deg,#fff5ee,#ffe3cc)] px-7 py-8 lg:px-9 lg:py-10">
          <p className="mb-3 text-[10px] font-semibold uppercase tracking-[1.8px] text-[#d18a65]">Let’s build what’s next</p><h2 className="max-w-[320px] text-[28px] leading-[1.3] font-semibold tracking-[-0.6px] text-[#25364c] lg:text-[32px]">Expert Guidance for <span className="text-[#fa7148]">Your Next Big Idea</span></h2>
          <div className="mt-8 hidden space-y-6 lg:block">{[
            ['Built around your business', 'Share your goals and get a practical plan tailored to your project.'],
            ['Experts across your stack', 'Web, mobile, design, marketing, and dedicated development teams.'],
            ['Clarity at every step', 'Get thoughtful recommendations and clear next steps from our team.'],
          ].map(([heading, description]) => <div key={heading} className="flex gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-[#ff7951]"><Check size={18} /></span><div><h3 className="text-sm leading-snug font-semibold">{heading}</h3><p className="mt-1.5 text-[13px] leading-relaxed text-[#6b7b90]">{description}</p></div></div>)}</div>
          <div aria-hidden="true" className="relative mx-auto mt-10 hidden w-fit rounded-3xl border border-white/70 bg-white/55 px-9 py-6 lg:block"><Monitor size={67} strokeWidth={1.2} className="text-[#597695]" /><span className="absolute -top-3 -right-4 grid size-10 place-items-center rounded-xl bg-white text-[#ff9466] shadow-sm"><Sparkles size={21} /></span><span className="absolute bottom-3 -left-4 grid size-10 place-items-center rounded-xl bg-[#fff9ee] text-[#c69b60] shadow-sm"><Layers3 size={20} /></span><p className="mt-3 text-[10px] font-medium text-[#8c9aac]">Your vision. Our expertise.</p></div>
        </aside>
        <div className="px-6 py-8 sm:px-9 lg:px-10 lg:py-10">
          <h2 id="consultation-title" className="pr-8 text-[24px] leading-tight font-semibold tracking-[-0.4px] text-[#2d415d] lg:text-[28px]">{title}</h2><p className="mt-2 max-w-lg text-sm leading-relaxed text-[#8594a9]">Fill in your details and our team will reach out to understand your project.</p>
          {success ? <div role="status" className="flex min-h-[380px] flex-col items-center justify-center text-center"><CheckCircle2 size={48} className="text-emerald-500" /><h3 className="mt-5 text-2xl font-semibold text-[#2d415d]">Your consultation request is received.</h3><p className="mt-3 text-sm text-[#8594a9]">We’ve received your enquiry. Our team will contact you to arrange the next steps.</p><button onClick={onClose} className="mt-6 rounded-xl bg-[#fa7148] px-6 py-3 text-sm font-semibold text-white">Done</button></div> : <form onSubmit={send} className="mt-7 space-y-4" aria-label="Free consultation form">
            <div className="grid gap-4 sm:grid-cols-2"><label className="block text-sm font-medium text-[#536580]">Full name <span className="text-[#ff7047]">*</span><span className="relative mt-2 block"><UserRound size={17} className="absolute top-[18px] left-4 text-[#ff7951]" /><input name="name" autoComplete="name" required minLength={2} maxLength={120} className={inputClass} /></span></label><label className="block text-sm font-medium text-[#536580]">Phone number <span className="text-[#ff7047]">*</span><span className="relative mt-2 block"><Phone size={17} className="absolute top-[18px] left-4 text-[#ff7951]" /><input name="phone" type="tel" autoComplete="tel" required maxLength={40} className={inputClass} /></span></label></div>
            <label className="block text-sm font-medium text-[#536580]">Email address <span className="text-[#ff7047]">*</span><span className="relative mt-2 block"><Mail size={17} className="absolute top-[18px] left-4 text-[#ff7951]" /><input name="email" type="email" autoComplete="email" required maxLength={254} className={inputClass} /></span></label>
            <label className="block text-sm font-medium text-[#536580]">City<span className="relative mt-2 block"><MapPin size={17} className="absolute top-[18px] left-4 text-[#ff7951]" /><input name="city" autoComplete="address-level2" maxLength={300} className={inputClass} /></span></label>
            <label className="block text-sm font-medium text-[#536580]">Additional notes<textarea name="message" maxLength={5000} rows={3} placeholder="Tell us about your requirements or questions…" className="mt-2 w-full resize-y rounded-[17px] border border-[#ffbfab] px-4 py-3 text-sm text-[#30435e] outline-none placeholder:text-[#a1adbf] focus:border-[#ff794e] focus:ring-3 focus:ring-orange-50" /></label>
            <div className="hidden" aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off" /></div>
            {error && <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">{error}</p>}
            <button type="submit" disabled={busy} className="inline-flex items-center justify-center gap-3 bg-[#fa7148] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_7px_17px_#fa714820] transition-colors hover:bg-[#ea623b] disabled:opacity-60">{busy ? 'Sending…' : buttonText}{busy ? <LoaderCircle size={17} className="animate-spin motion-reduce:animate-none" /> : <Send size={17} />}</button>
          </form>}
        </div>
      </div>
    </dialog>, document.body,
  )
}
