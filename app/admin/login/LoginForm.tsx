'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AlertCircle, ArrowRight, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail } from 'lucide-react'

export default function LoginForm() {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [visible, setVisible] = useState(false)
  const errorRef = useRef<HTMLDivElement>(null)
  async function login(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    setBusy(true); setError('')
    try {
      const response = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Unable to sign in.')
      router.replace('/admin'); router.refresh()
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unable to sign in. Please try again.')
      requestAnimationFrame(() => errorRef.current?.focus())
    }
    finally { setBusy(false) }
  }
  return (
    <form onSubmit={login} className="mt-[30px] max-[800px]:mt-[25px] [&>div+div]:mt-5" aria-label="Admin sign in" aria-busy={busy}>
      <div className="[&>label]:mb-2 [&>label]:block [&>label]:text-xs [&>label]:font-medium [&>label]:text-[#31445f]">
        <label htmlFor="admin-email">Email address</label>
        <div className="relative flex min-h-[51px] items-center gap-[11px] rounded-[10px] border border-[#dce3ee] bg-white px-[15px] shadow-[0_2px_3px_#172b4a02] transition-[border-color,box-shadow] focus-within:border-[#5476a7] focus-within:shadow-[0_0_0_3px_#3c669311] motion-reduce:transition-none [&>svg]:shrink-0 [&>svg]:text-[#91a0b6] [&>svg]:stroke-[1.6] [&:focus-within>svg]:text-[#3b5f92] [&_input]:h-[49px] [&_input]:w-full [&_input]:min-w-0 [&_input]:border-none [&_input]:bg-transparent [&_input]:font-[inherit] [&_input]:text-xs [&_input]:font-normal [&_input]:text-[#263b5d] [&_input]:outline-none [&_input::placeholder]:font-light [&_input::placeholder]:text-[#a0acbd] [&_input:disabled]:cursor-wait [&_input:disabled]:opacity-65 max-[800px]:[&_input]:text-base">
          <Mail size={18} aria-hidden="true" />
          <input id="admin-email" name="email" type="email" autoComplete="username" autoCapitalize="none" spellCheck={false} required maxLength={254} placeholder="you@digitonix.in" disabled={busy} aria-describedby={error ? 'login-error' : undefined} />
        </div>
      </div>
      <div className="[&>label]:mb-2 [&>label]:block [&>label]:text-xs [&>label]:font-medium [&>label]:text-[#31445f]">
        <label htmlFor="admin-password">Password</label>
        <div className="relative flex min-h-[51px] items-center gap-[11px] rounded-[10px] border border-[#dce3ee] bg-white px-[15px] shadow-[0_2px_3px_#172b4a02] transition-[border-color,box-shadow] focus-within:border-[#5476a7] focus-within:shadow-[0_0_0_3px_#3c669311] motion-reduce:transition-none [&>svg]:shrink-0 [&>svg]:text-[#91a0b6] [&>svg]:stroke-[1.6] [&:focus-within>svg]:text-[#3b5f92] [&_input]:h-[49px] [&_input]:w-full [&_input]:min-w-0 [&_input]:border-none [&_input]:bg-transparent [&_input]:font-[inherit] [&_input]:text-xs [&_input]:font-normal [&_input]:text-[#263b5d] [&_input]:outline-none [&_input::placeholder]:font-light [&_input::placeholder]:text-[#a0acbd] [&_input:disabled]:cursor-wait [&_input:disabled]:opacity-65 max-[800px]:[&_input]:text-base">
          <LockKeyhole size={18} aria-hidden="true" />
          <input id="admin-password" name="password" type={visible ? 'text' : 'password'} autoComplete="current-password" required maxLength={256} placeholder="Enter your password" disabled={busy} aria-describedby={error ? 'login-error' : undefined} />
          <button type="button" className="-mr-[5px] grid h-[34px] w-[30px] shrink-0 cursor-pointer place-items-center rounded-md border-none bg-transparent text-[#98a6ba] transition-colors hover:bg-[#f0f4fa] hover:text-[#284a7e] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#829ec7] motion-reduce:transition-none" onClick={() => setVisible(value => !value)} aria-label={visible ? 'Hide password' : 'Show password'} aria-pressed={visible} disabled={busy}>{visible ? <EyeOff size={18} /> : <Eye size={18} />}</button>
        </div>
      </div>
      {error && <div id="login-error" role="alert" tabIndex={-1} ref={errorRef} className="mt-[18px] flex items-start gap-[9px] rounded-[9px] border border-[#f0cece] bg-[#fff5f5] p-3 text-xs leading-[1.6] text-[#9d3434] [&>svg]:mt-px [&>svg]:shrink-0"><AlertCircle size={18} /><span>{error}</span></div>}
      <button type="submit" disabled={busy} className="mt-[26px] flex min-h-[51px] w-full cursor-pointer items-center justify-center gap-3.5 rounded-[10px] border border-[#143771] bg-[linear-gradient(110deg,#1d437f,#142e5d)] px-5 py-[13px] text-xs font-medium text-white shadow-[0_5px_10px_#13336c14,inset_0_1px_0_#ffffff12] transition-[box-shadow,transform,filter] enabled:hover:-translate-y-px enabled:hover:brightness-114 enabled:hover:shadow-[0_8px_18px_#13336c24] enabled:active:translate-y-0 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#829ec7] disabled:cursor-wait disabled:opacity-70 motion-reduce:transition-none">
        <span>{busy ? 'Opening your workspace…' : 'Sign in to workspace'}</span>
        {busy ? <LoaderCircle size={19} className="animate-spin motion-reduce:animate-none" /> : <ArrowRight size={19} />}
      </button>
    </form>
  )
}
