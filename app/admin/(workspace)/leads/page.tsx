import LeadDashboard from '../../LeadDashboard'

export const dynamic = 'force-dynamic'
export default async function LeadsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams
  const filters = Object.fromEntries(['q', 'status', 'kind', 'source'].map(key => [key, typeof params[key] === 'string' ? params[key] : '']))
  return <LeadDashboard key={JSON.stringify(filters)} initialFilters={filters} />
}
