import { Page } from "@/components/shared"
import { AnalyticsSkeleton } from "@/features/analytics/components/analytics-skeleton"

export default function AnalyticsLoading() {
  return (
    <Page title="Analytics" description="Jumlah alert per hari, per pelanggaran, dan per agency.">
      <AnalyticsSkeleton />
    </Page>
  )
}
