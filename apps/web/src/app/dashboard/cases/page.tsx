import { Suspense } from "react"
import Link from "next/link"
import { ArrowUpRight, FolderOpen, FunnelX } from "lucide-react"
import { AGENCY_CODES, CASE_STATUSES, type CaseStatus } from "@siren/shared/constants"
import { EmptyState, Page, Panel, TableSkeleton } from "@/components/shared"
import { Button } from "@/components/ui/button"
import type { CaseSummary } from "@/features/cases/case-types"
import { CaseFilters } from "@/features/cases/components/case-filters"
import { CaseTable } from "@/features/cases/components/case-table"
import { apiFetch } from "@/server/api"

type SearchParams = Promise<Record<string, string | string[] | undefined>>

/** Batas API per permintaan. */
const LIST_LIMIT = 50

const GROUPS: ReadonlyArray<{ title: string; statuses: readonly CaseStatus[] }> = [
  { title: "Perlu ditindaklanjuti", statuses: ["opened", "in_progress"] },
  { title: "Menunggu ditutup", statuses: ["resolved"] },
  { title: "Sudah ditutup", statuses: ["closed"] },
]

export default function CasesPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Page title="Cases" description="Case yang perlu ditindaklanjuti tampil lebih dulu, yang terbaru di atas.">
      <CaseFilters />
      <Suspense fallback={<TableSkeleton />}>
        <CasesList searchParams={searchParams} />
      </Suspense>
    </Page>
  )
}

async function CasesList({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const status = CASE_STATUSES.find((s) => s === params.status)
  const agencyCode = AGENCY_CODES.find((code) => code === params.agencyCode)
  const scope = params.scope === "all" ? "all" : "mine"

  // API hanya memberi 50 case terbaru, jadi diambil per status: case lama yang
  // masih berjalan tidak boleh hilang karena terdesak case yang sudah ditutup.
  const lists = await Promise.all(
    (status ? [status] : CASE_STATUSES).map(async (s) => {
      const query = new URLSearchParams({ scope, status: s })
      if (agencyCode) query.set("agencyCode", agencyCode)
      const res = await apiFetch(`/api/v1/cases?${query}`)
      if (!res.ok) throw new Error(`Daftar case gagal dimuat: HTTP ${res.status}`)
      return ((await res.json()) as { cases: CaseSummary[] }).cases
    }),
  )
  const cases = lists.flat().sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))

  if (cases.length === 0) return <NoCases filtered={Boolean(status || agencyCode)} scope={scope} />

  const groups = GROUPS.map(({ title, statuses }) => ({ title, cases: cases.filter((c) => statuses.includes(c.status)) }))
  return (
    <>
      <CaseTable groups={groups.filter((group) => group.cases.length > 0)} />
      {lists.some((list) => list.length === LIST_LIMIT) && (
        <p className="mt-3 text-muted-foreground">Menampilkan paling banyak {LIST_LIMIT} case terbaru untuk tiap status.</p>
      )}
    </>
  )
}

function NoCases({ filtered, scope }: { filtered: boolean; scope: "mine" | "all" }) {
  const own = scope === "mine"
  return (
    <Panel>
      {filtered ? (
        <EmptyState
          icon={FolderOpen}
          title="Tidak ada case yang cocok"
          description={own ? "Tidak ada case di agency Anda untuk filter ini." : "Tidak ada case di semua agency untuk filter ini."}
          action={<Button variant="outline" render={<Link href={own ? "/dashboard/cases" : "/dashboard/cases?scope=all"} />}><FunnelX aria-hidden="true" />Hapus filter</Button>}
        />
      ) : (
        <EmptyState
          icon={FolderOpen}
          title="Belum ada case"
          description="Case dibuka saat sebuah alert di-dispatch."
          action={<Button render={<Link href={own ? "/dashboard/alerts" : "/dashboard/alerts?scope=all"} />}><ArrowUpRight aria-hidden="true" />Buka Alerts</Button>}
        />
      )}
    </Panel>
  )
}
