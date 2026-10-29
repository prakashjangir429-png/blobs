import { redirect } from 'next/navigation'
import { adminSession } from '@/lib/server/auth'
import AdminShell from '../AdminShell'

export default async function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  const session = await adminSession()
  if (!session) redirect('/admin/login')
  return <AdminShell email={String(session.email)}>{children}</AdminShell>
}
