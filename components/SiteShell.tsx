'use client'

import { usePathname } from 'next/navigation'
import { Navigation } from './Navigation'
import { Footer } from './Footer'
import PageEnquiry from './PageEnquiry'

export default function SiteShell({ children }: { children: React.ReactNode }) {
  const path = usePathname()
  if (path === '/admin' || path.startsWith('/admin/')) return <>{children}</>
  return <><Navigation />{children}<PageEnquiry /><Footer /></>
}
