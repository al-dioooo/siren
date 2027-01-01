import { Suspense } from "react"
import Link from "next/link"
import { Building2, FunnelX, SearchX, Waves } from "lucide-react"
import type { SearchParams } from "nuqs/server"
import { EmptyState, Page, Pager, Panel, TableSkeleton } from "@/components/shared"
import { Button } from "@/components/ui/button"
import type { AlertSummary } from "@/features/alerts/alert-types"
import { AlertTable } from "@/features/alerts/components/alert-table"
import { QueueFilters } from "@/features/alerts/components/queue-filters"
import { loadQueueParams, serializeQueueParams } from "@/features/alerts/components/queue-params"
import { ALERT_QUEUE_PAGE_SIZE } from "@/lib/constants"
import { apiFetch } from "@/server/api"

const QUEUE_PATH = "/dashboard/alerts"

export default function AlertsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return (
    <Page title="Alerts" description="Pelanggaran yang terdeteksi, terbaru di atas. Buka baris untuk memeriksa bukti, atau tahan tombolnya untuk langsung membuka case.">
      <QueueFilters>
        <Suspense fallback={<TableSkeleton />}>
          <Queue searchParams={searchParams} />
        </Suspense>
      </QueueFilters>
    </Page>
  )
}

async function Queue({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await loadQueueParams(searchParams)
  const res = await apiFetch(serializeQueueParams(`/api/v1/alerts?limit=${ALERT_QUEUE_PAGE_SIZE}`, params))
  if (!res.ok) throw new Error(`Alert gagal dimuat: HTTP ${res.status}`)
  const { alerts, nextCursor } = (await res.json()) as { alerts: AlertSummary[]; nextCursor: string | null }

  if (alerts.length === 0) {
    const { scope, cursor, ...filters } = params
    const filtered = Object.values(filters).some(Boolean)
    return (
      <Panel flush>
        {filtered || cursor ? (
          <EmptyState
            icon={SearchX}
            title="Tidak ada alert yang cocok"
            description="Tidak ada alert untuk gabungan filter ini."
            action={<Button variant="outline" render={<Link href={serializeQueueParams(QUEUE_PATH, { scope })} />}><FunnelX aria-hidden="true" />Hapus filter</Button>}
          />
        ) : scope === "mine" ? (
          <EmptyState
            icon={Waves}
            title="Belum ada alert untuk agency Anda"
            description="Alert agency lain tetap bisa dilihat."
            action={<Button variant="outline" render={<Link href={serializeQueueParams(QUEUE_PATH, { scope: "all" })} />}><Building2 aria-hidden="true" />Lihat semua agency</Button>}
          />
        ) : (
          <EmptyState icon={Waves} title="Belum ada alert" description="Alert muncul di sini begitu SIREN mendeteksi pelanggaran." />
        )}
      </Panel>
    )
  }

  return (
    <Panel flush>
      <AlertTable alerts={alerts} />
      <Pager
        label="Halaman alert"
        summary={`${alerts.length} alert di halaman ini`}
        firstHref={params.cursor && serializeQueueParams(QUEUE_PATH, { ...params, cursor: null })}
        nextHref={nextCursor && serializeQueueParams(QUEUE_PATH, { ...params, cursor: nextCursor })}
      />
    </Panel>
  )
}
