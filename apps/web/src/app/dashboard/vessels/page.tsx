import { Suspense } from "react"
import { Page, TableSkeleton } from "@/components/shared"
import { VesselSearch } from "@/features/vessels/components/vessel-search"
import { VesselTable } from "@/features/vessels/components/vessel-table"
import type { VesselRow } from "@/features/vessels/vessel-types"
import { apiFetch } from "@/server/api"

type SearchParams = Promise<Record<string, string | string[] | undefined>>

export default function VesselsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Page title="Vessels" description="Registry kapal terpantau: identitas, izin, dan alert yang pernah tercatat.">
      <VesselSearch />
      <Suspense fallback={<TableSkeleton rows={10} />}>
        <Registry searchParams={searchParams} />
      </Suspense>
    </Page>
  )
}

async function Registry({ searchParams }: { searchParams: SearchParams }) {
  const { q, cursor } = await searchParams
  const query = typeof q === "string" ? q.trim() : ""
  const params = new URLSearchParams()
  if (query) params.set("q", query)
  if (typeof cursor === "string" && cursor) params.set("cursor", cursor)

  const res = await apiFetch(`/api/v1/vessels?${params}`)
  if (!res.ok) throw new Error(`Registry kapal gagal dimuat: HTTP ${res.status}`)
  const { vessels, nextCursor } = (await res.json()) as { vessels: VesselRow[]; nextCursor: string | null }
  return <VesselTable vessels={vessels} nextCursor={nextCursor} query={query} paged={params.has("cursor")} />
}
