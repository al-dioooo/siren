import { Skeleton } from "@/components/ui/skeleton"

/** Kerangka seukuran isi halaman supaya tidak ada yang melompat saat data tiba. */
export function AnalyticsSkeleton() {
  return (
    <div role="status" aria-label="Memuat statistik">
      <Skeleton className="mb-6 h-8 w-full max-w-2xl rounded-lg" />
      <Skeleton className="mb-2 h-7 w-full max-w-md" />
      <Skeleton className="mb-6 h-16 w-full max-w-xl" />
      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-96 w-full rounded-2xl lg:col-span-2" />
        <Skeleton className="h-72 w-full rounded-2xl" />
        <Skeleton className="h-72 w-full rounded-2xl" />
      </div>
    </div>
  )
}
