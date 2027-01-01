"use client"

import { RefreshCw, TriangleAlert } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "./empty-state"
import { Panel } from "./panel"

/** Isi error.tsx: sebutkan apa yang gagal, tawarkan coba lagi. */
export function RouteError({ title, retry }: { title: string; /** `unstable_retry` dari error.tsx: mengambil ulang data server, sedangkan `reset` hanya merender ulang hasil yang gagal. */ retry: () => void }) {
  return (
    <div className="mx-auto w-full max-w-360 px-4 py-10 md:px-6">
      <Panel flush>
        <EmptyState icon={TriangleAlert} title={title} description="API SIREN tidak menjawab. Periksa koneksi, lalu coba lagi." action={<Button onClick={retry}><RefreshCw aria-hidden="true" />Coba lagi</Button>} />
      </Panel>
    </div>
  )
}

/** Kerangka tabel saat data dimuat. */
export function TableSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <div className="space-y-2 rounded-2xl border bg-card p-5" aria-hidden="true">
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className="h-10 w-full" />
      ))}
    </div>
  )
}

/** Isi loading.tsx untuk halaman daftar. */
export function PageSkeleton() {
  return (
    <div className="mx-auto w-full max-w-360 px-4 pt-5 md:px-6" role="status" aria-label="Memuat">
      <Skeleton className="mb-2 h-8 w-48" />
      <Skeleton className="mb-5 h-4 w-80 max-w-full" />
      <TableSkeleton />
    </div>
  )
}
