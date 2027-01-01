import { Suspense } from "react"
import { MAP_DEFAULT_TIME_RANGE, MAP_TIME_RANGES } from "@siren/shared/constants"
import type { AlertSummary } from "@/features/alerts/alert-types"
import { CommandSkeleton } from "@/features/alerts/components/command/command-skeleton"
import { CommandView, type CommandStats } from "@/features/alerts/components/command/command-view"
import { apiFetch, responseTime } from "@/server/api"
import { getSessionOrRedirect, toViewer } from "@/server/session"

type SearchParams = Promise<Record<string, string | string[] | undefined>>

const ALERT_LIMIT = 100
const FILTER_PARAMS = ["scope", "ruleType", "status", "wppZone", "vesselQuery", "agencyCode"] as const

export default function CommandPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<CommandSkeleton />}>
      <Command searchParams={searchParams} />
    </Suspense>
  )
}

async function Command({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const range = MAP_TIME_RANGES.find((r) => r === params.range) ?? MAP_DEFAULT_TIME_RANGE
  const query = new URLSearchParams({ limit: String(ALERT_LIMIT), since: range })
  for (const key of FILTER_PARAMS) {
    const value = params[key]
    if (typeof value === "string" && value) query.set(key, value)
  }

  const [user, alertsRes, statsRes] = await Promise.all([getSessionOrRedirect(), apiFetch(`/api/v1/alerts?${query}`), apiFetch("/api/v1/stats/overview")])
  if (!alertsRes.ok) throw new Error(`Alert gagal dimuat: HTTP ${alertsRes.status}`)
  const { alerts, nextCursor } = (await alertsRes.json()) as { alerts: AlertSummary[]; nextCursor: string | null }
  // Statistik hanya pelengkap: bila gagal, Command tetap tampil tanpanya.
  const stats = statsRes.ok ? ((await statsRes.json()) as CommandStats) : null

  return <CommandView alerts={alerts} truncated={nextCursor !== null} stats={stats} now={responseTime(alertsRes)} viewer={toViewer(user)} />
}
