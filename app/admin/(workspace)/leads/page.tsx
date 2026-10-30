import LeadManagement from '../../LeadManagement'

export const dynamic = 'force-dynamic'
export default async function LeadsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams
  const filters = Object.fromEntries(['q', 'status', 'kind', 'source', 'sort', 'range'].filter(key => typeof params[key] === 'string').map(key => [key, params[key] as string]))
  return <LeadManagement key={JSON.stringify(filters)} initialFilters={filters} />
}
