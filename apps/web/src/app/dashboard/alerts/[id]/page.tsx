import { Suspense } from "react"
import { notFound } from "next/navigation"
import { Page } from "@/components/shared"
import type { AlertDetail } from "@/features/alerts/alert-types"
import { AlertActions } from "@/features/alerts/components/alert-actions"
import { AlertChronology } from "@/features/alerts/components/alert-chronology"
import { AlertCitations } from "@/features/alerts/components/alert-citations"
import { AlertDetailSkeleton } from "@/features/alerts/components/alert-detail-skeleton"
import { AlertEvidence } from "@/features/alerts/components/alert-evidence"
import { AlertLead } from "@/features/alerts/components/alert-lead"
import { AlertPositionCard } from "@/features/alerts/components/alert-position-card"
import { AlertVessel } from "@/features/alerts/components/alert-vessel"
import { ExplanationCard } from "@/features/alerts/components/explanation-card"
import { vesselLabel } from "@/lib/format"
import { apiFetch } from "@/server/api"
import { getSessionOrRedirect, toViewer } from "@/server/session"

type Params = Promise<{ id: string }>

export default function AlertDetailPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<AlertDetailSkeleton />}>
      <AlertDetailContent params={params} />
    </Suspense>
  )
}

async function AlertDetailContent({ params }: { params: Params }) {
  const { id } = await params
  const [user, res] = await Promise.all([getSessionOrRedirect(), apiFetch(`/api/v1/alerts/${encodeURIComponent(id)}`)])
  if (res.status === 404) notFound()
  if (!res.ok) throw new Error(`Alert gagal dimuat: HTTP ${res.status}`)
  const alert = (await res.json()) as AlertDetail

  return (
    <Page
      title={vesselLabel(alert.vessel)}
      back={{ href: "/dashboard/alerts", label: "Alerts" }}
      description={<AlertLead alert={alert} />}
      actions={
        // Selebar kolom kanan, supaya formulir alasan punya ruang dan tidak menggeser judul.
        <div className="w-[min(24rem,calc(100vw-2rem))]">
          <AlertActions
            key={alert.id}
            alert={{ id: alert.id, status: alert.status, agencyCode: alert.agency?.code ?? null, vessel: alert.vessel }}
            viewer={toViewer(user)}
            caseLink={alert.case}
          />
        </div>
      }
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <AlertPositionCard alert={alert} />
        <AlertChronology alert={alert} />
        <div className="min-w-0 space-y-4">
          <ExplanationCard alertId={alert.id} initialExplanation={alert.explanation} />
          <AlertEvidence alert={alert} />
        </div>
        <div className="min-w-0 space-y-4">
          <AlertCitations citations={alert.citations} />
          <AlertVessel vessel={alert.vessel} />
        </div>
      </div>
    </Page>
  )
}
