import { ArrowLeft, FunnelX, ScrollText } from "lucide-react"
import Link from "next/link"
import { Suspense } from "react"
import { EmptyState, Page, Panel, TableSkeleton } from "@/components/shared"
import { Button } from "@/components/ui/button"
import { AUDIT_FILTERS, type AuditEntry } from "@/features/audit/audit-log"
import { AuditFilters } from "@/features/audit/components/audit-filters"
import { AuditTable } from "@/features/audit/components/audit-table"
import { apiFetch } from "@/server/api"

type SearchParams = Promise<Record<string, string | string[] | undefined>>

export default function AuditPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Page title="Audit" description="Catatan tindakan pengguna, tidak bisa diubah atau dihapus.">
      <Suspense fallback={<TableSkeleton rows={10} />}>
        <AuditContent searchParams={searchParams} />
      </Suspense>
    </Page>
  )
}

async function AuditContent({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const query = new URLSearchParams()
  for (const key of AUDIT_FILTERS) {
    const value = params[key]
    if (typeof value === "string" && value.trim()) query.set(key, value.trim())
  }
  const firstHref = `/dashboard/audit?${query}`
  const filtered = query.size > 0
  const cursor = typeof params.cursor === "string" && params.cursor ? params.cursor : null
  if (cursor) query.set("cursor", cursor)

  const res = await apiFetch(`/api/v1/audit?${query}`)
  if (res.status === 403) {
    return (
      <Panel flush>
        <EmptyState
          icon={ScrollText}
          title="Audit hanya untuk admin"
          description="Akun Anda tidak memiliki peran admin. Hubungi admin SIREN bila Anda perlu memeriksa catatan ini."
          action={<Button variant="outline" render={<Link href="/dashboard" />}><ArrowLeft aria-hidden="true" />Kembali ke Command</Button>}
        />
      </Panel>
    )
  }
  if (!res.ok) throw new Error(`API /audit gagal: ${res.status}`)
  const { entries, nextCursor }: { entries: AuditEntry[]; nextCursor: string | null } = await res.json()
  if (nextCursor) query.set("cursor", nextCursor)

  return (
    <>
      <AuditFilters />
      {entries.length > 0 ? (
        <AuditTable entries={entries} nextHref={nextCursor && `/dashboard/audit?${query}`} firstHref={cursor && firstHref} />
      ) : (
        <Panel flush>
          <EmptyState
            icon={ScrollText}
            title={filtered ? "Tidak ada entri yang cocok" : "Belum ada entri audit"}
            description={filtered ? "Perluas rentang tanggal atau hapus filter untuk melihat entri lain." : "Entri muncul di sini setelah ada tindakan pada alert atau case."}
            action={filtered && <Button variant="outline" render={<Link href="/dashboard/audit" />}><FunnelX aria-hidden="true" />Hapus filter</Button>}
          />
        </Panel>
      )}
    </>
  )
}
