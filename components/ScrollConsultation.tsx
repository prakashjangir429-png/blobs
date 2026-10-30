'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import ConsultationModal from './ConsultationModal'

export default function ScrollConsultation() {
  const pathname = usePathname()
  const seen = useRef(new Set<string>())
  const [open, setOpen] = useState(false)
  useEffect(() => {
    setOpen(false)
    if (pathname.startsWith('/admin') || seen.current.has(pathname)) return
    function check() {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight
      if (scrollable <= 0 || window.scrollY / scrollable < 0.5 || document.querySelector('dialog[open]')) return
      if (document.activeElement?.matches('input, textarea, select')) return
      seen.current.add(pathname)
      setOpen(true)
      window.removeEventListener('scroll', check)
    }
    window.addEventListener('scroll', check, { passive: true })
    return () => window.removeEventListener('scroll', check)
  }, [pathname])
  return <ConsultationModal key={pathname} isOpen={open} onClose={() => setOpen(false)} />
}
