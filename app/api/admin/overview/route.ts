import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/server/auth'
import { database } from '@/lib/server/database'
import { apiError } from '@/lib/server/http'

export const dynamic = 'force-dynamic'
export async function GET() {
  try {
    await requireAdmin()
    const now = new Date()
    const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
    const today = new Date(`${day}T00:00:00+05:30`)
    const week = new Date(today.getTime() - 6 * 86400000)
    const collection = (await database()).collection('leads')
    const [summary, latest] = await Promise.all([
      collection.aggregate([{ $facet: {
        counts: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
        today: [{ $match: { createdAt: { $gte: today } } }, { $count: 'count' }],
        week: [{ $match: { createdAt: { $gte: week } } }, { $count: 'count' }],
        sources: [{ $group: { _id: '$sourceRoute', count: { $sum: 1 } } }, { $sort: { count: -1, _id: 1 } }, { $limit: 5 }],
        daily: [{ $match: { createdAt: { $gte: week } } }, { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'Asia/Kolkata' } }, count: { $sum: 1 } } }, { $sort: { _id: 1 } }],
        kinds: [{ $group: { _id: '$kind', count: { $sum: 1 } } }],
      } }]).toArray(),
      collection.find({}, { projection: { name: 1, email: 1, sourceRoute: 1, kind: 1, status: 1, createdAt: 1 } }).sort({ createdAt: -1, _id: -1 }).limit(5).toArray(),
    ])
    const results = summary[0]
    const daily = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(week.getTime() + index * 86400000)
      const key = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date)
      return { date: key, count: results.daily.find((item: { _id: string }) => item._id === key)?.count || 0 }
    })
    return NextResponse.json({
      total: results.counts.reduce((sum: number, item: { count: number }) => sum + item.count, 0),
      today: results.today[0]?.count || 0, week: results.week[0]?.count || 0,
      counts: results.counts, sources: results.sources, kinds: results.kinds, daily, latest, generatedAt: now.toISOString(),
    }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) { return apiError(error) }
}
