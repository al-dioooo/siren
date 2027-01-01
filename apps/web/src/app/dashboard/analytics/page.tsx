import { CalendarRange, ChartColumn } from "lucide-react"
import Link from "next/link"
import { Suspense } from "react"
import { EmptyState, Page, Panel } from "@/components/shared"
import { Button } from "@/components/ui/button"
import { AnalyticsReport } from "@/features/analytics/components/analytics-report"
import { AnalyticsSkeleton } from "@/features/analytics/components/analytics-skeleton"
import { RangePicker } from "@/features/analytics/components/range-picker"
import { RETENTION_DAYS, addDays, formatLongDay, statsRange, summarize, type DailyStats } from "@/features/analytics/summary"
import { apiFetch, responseTime } from "@/server/api"

type SearchParams = Promise<Record<string, string | string[] | undefined>>

const STATS_PARAMS = ["from", "to", "agency"] as const

export default function AnalyticsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Page title="Analytics" description="Jumlah alert per hari, per pelanggaran, dan per agency.">
      <Suspense fallback={<AnalyticsSkeleton />}>
        <AnalyticsContent searchParams={searchParams} />
      </Suspense>
    </Page>
  )
}

async function AnalyticsContent({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const query = new URLSearchParams()
  for (const key of STATS_PARAMS) {
    const value = params[key]
    if (typeof value === "string" && value) query.set(key, value)
  }

  const res = await apiFetch(`/api/v1/stats/daily?${query}`)
  if (!res.ok) throw new Error(`API /stats/daily gagal: ${res.status}`)
  const stats: DailyStats = await res.json()
  const today = new Date(responseTime(res)).toISOString().slice(0, 10)
  const range = statsRange(stats)
  const summary = summarize(stats, today)

  query.delete("agency")
  return (
    <>
      <RangePicker range={range} today={today} />
      {summary ? (
        <AnalyticsReport summary={summary} allAgenciesHref={stats.agency && `/dashboard/analytics?${query}`} />
      ) : (
        <Panel flush>
          <EmptyState
            icon={ChartColumn}
            title="Tidak ada alert pada rentang ini"
            description={emptyReason(stats, range, today)}
            action={<Button variant="outline" render={<Link href="/dashboard/analytics" />}><CalendarRange aria-hidden="true" />Lihat 30 hari terakhir</Button>}
          />
        </Panel>
      )}
    </>
  )
}

function emptyReason({ agency }: DailyStats, { from, to }: { from: string; to: string }, today: string): string {
  if (from > to) return "Tanggal awal berada setelah tanggal akhir."
  if (to <= addDays(today, -RETENTION_DAYS)) return `Statistik harian hanya tersimpan ${RETENTION_DAYS} hari terakhir.`
  const period = `dari ${formatLongDay(from)} sampai ${formatLongDay(to)}`
  return agency ? `Tidak ada alert untuk ${agency.replace("_", " ")} ${period}.` : `Tidak ada alert ${period}.`
}
