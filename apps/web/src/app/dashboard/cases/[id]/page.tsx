import { Suspense } from "react"
import { notFound } from "next/navigation"
import { Download } from "lucide-react"
import { AgencyTag, Page, Panel, StatusBadge } from "@/components/shared"
import { Button } from "@/components/ui/button"
import type { CaseDetail } from "@/features/cases/case-types"
import { CaseControls } from "@/features/cases/components/case-controls"
import { CaseAlertPanel, CaseAttachmentsPanel, CaseVesselPanel } from "@/features/cases/components/case-panels"
import { CaseSkeleton } from "@/features/cases/components/case-skeleton"
import { CaseTimeline } from "@/features/cases/components/case-timeline"
import { CaseWorkflow } from "@/features/cases/components/case-workflow"
import { NoteComposer } from "@/features/cases/components/note-composer"
import { vesselLabel } from "@/lib/format"
import { relativeTime } from "@/lib/relative-time"
import { apiFetch } from "@/server/api"

export default function CaseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<CaseSkeleton />}>
      <CaseDetailContent params={params} />
    </Suspense>
  )
}

async function CaseDetailContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const path = `/api/v1/cases/${encodeURIComponent(id)}`
  const res = await apiFetch(path)
  if (res.status === 404) notFound()
  if (!res.ok) throw new Error(`Case detail gagal dimuat: HTTP ${res.status}`)
  const kasus = (await res.json()) as CaseDetail

  return (
    <Page
      back={{ href: "/dashboard/cases", label: "Cases" }}
      title={
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <span className="tabular-nums">{kasus.caseCode}, {vesselLabel(kasus.vessel)}</span>
          <StatusBadge status={kasus.status} />
        </span>
      }
      description={
        <>
          Ditugaskan ke <AgencyTag code={kasus.agency.code} />. Dibuka {relativeTime(kasus.createdAt)} oleh {kasus.openedBy.name}.
        </>
      }
      actions={
        <Button variant="outline" render={<a href={`${path}/evidence.pdf`} />}>
          <Download aria-hidden="true" />
          Unduh Evidence PDF
        </Button>
      }
    >
      <div className="space-y-4">
        <Panel title="Alur penanganan">
          <div className="grid gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
            <CaseWorkflow kasus={kasus} />
            <CaseControls caseId={kasus.id} status={kasus.status} agencyCode={kasus.agency.code} allowedTransitions={kasus.allowedTransitions} />
          </div>
        </Panel>

        <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="space-y-4">
            <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
              <Panel title="Timeline">
                <CaseTimeline kasus={kasus} />
              </Panel>
              <Panel title="Tambah catatan" className="lg:sticky lg:top-18">
                <NoteComposer caseId={kasus.id} />
              </Panel>
            </div>
            <CaseAlertPanel alert={kasus.alert} />
          </div>
          <div className="grid items-start gap-4 md:max-xl:grid-cols-2">
            <CaseAttachmentsPanel caseId={kasus.id} attachments={kasus.attachments} />
            <CaseVesselPanel vessel={kasus.vessel} />
          </div>
        </div>
      </div>
    </Page>
  )
}
