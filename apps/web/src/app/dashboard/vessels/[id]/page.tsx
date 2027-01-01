import { Suspense } from "react"
import { notFound } from "next/navigation"
import { VesselDetailSkeleton, VesselDetailView } from "@/features/vessels/components/vessel-detail-view"
import type { TimedTrack } from "@/components/map/track"
import type { VesselDetail } from "@/features/vessels/vessel-types"
import { apiFetch } from "@/server/api"

export default function VesselPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<VesselDetailSkeleton />}>
      <Vessel params={params} />
    </Suspense>
  )
}

async function Vessel({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const path = `/api/v1/vessels/${encodeURIComponent(id)}`
  const [res, trackRes] = await Promise.all([apiFetch(path), apiFetch(`${path}/track?since=7d`)])
  if (res.status === 404) notFound()
  if (!res.ok) throw new Error(`Kapal gagal dimuat: HTTP ${res.status}`)
  const [vessel, track] = await Promise.all([
    res.json() as Promise<VesselDetail>,
    trackRes.ok ? (trackRes.json() as Promise<TimedTrack>) : null,
  ])
  return <VesselDetailView vessel={vessel} track={track} />
}
