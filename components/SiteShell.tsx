'use client'

import { usePathname } from 'next/navigation'
import { Navigation } from './Navigation'
import { Footer } from './Footer'
import PageEnquiry from './PageEnquiry'
import ScrollConsultation from './ScrollConsultation'
import LatestBlogs from './LatestBlogs'
import LocationFooterLinks from './LocationFooterLinks'
import WhatsAppContact from './WhatsAppContact'

export default function SiteShell({ children }: { children: React.ReactNode }) {
  const path = usePathname()
  if (path === '/admin' || path.startsWith('/admin/')) return <>{children}</>
  return <><Navigation />{children}<PageEnquiry />{path !== '/' && <LatestBlogs />}<LocationFooterLinks /><Footer /><ScrollConsultation /><WhatsAppContact /></>
}
