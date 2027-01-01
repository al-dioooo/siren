import { Suspense } from "react"
import { RULE_THRESHOLDS } from "@siren/shared/constants"
import { Page } from "@/components/shared"
import { DarkVesselDeck, DarkVesselSkeleton } from "@/features/vessels/components/dark-vessel-deck"
import type { DarkVessel } from "@/features/vessels/vessel-types"
import { apiFetch, responseTime } from "@/server/api"

export default function DarkVesselsPage() {
  return (
    <Page
      title="Dark Vessels"
      description={`Kapal yang sinyal AIS-nya hilang lebih dari ${RULE_THRESHOLDS.AIS_GAP_HOURS} jam dalam 7 hari terakhir, terlama di atas.`}
    >
      <Suspense fallback={<DarkVesselSkeleton />}>
        <Watchlist />
      </Suspense>
    </Page>
  )
}

async function Watchlist() {
  const res = await apiFetch("/api/v1/dark-vessels")
  if (!res.ok) throw new Error(`Dark vessels gagal dimuat: HTTP ${res.status}`)
  const { darkVessels, windowDays } = (await res.json()) as { darkVessels: DarkVessel[]; windowDays: number }
  return <DarkVesselDeck darkVessels={darkVessels} windowDays={windowDays} now={responseTime(res)} />
}
