import { Skeleton } from "@/components/ui/skeleton"

/** Kerangka dengan susunan yang sama seperti halaman detail. */
export function AlertDetailSkeleton() {
  return (
    <div className="mx-auto w-full max-w-360 px-4 pt-5 pb-10 md:px-6" role="status" aria-label="Memuat alert">
      <Skeleton className="mb-3 h-4 w-16" />
      <div className="mb-5 flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="w-full max-w-prose sm:w-1/2">
          <Skeleton className="mb-2.5 h-7 w-56" />
          <Skeleton className="mb-3 h-5 w-72 max-w-full" />
          <Skeleton className="h-6 w-full" />
        </div>
        <Skeleton className="h-9 w-44 sm:h-8" />
      </div>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <Skeleton className="h-83 rounded-2xl lg:h-107" />
        <Skeleton className="h-64 rounded-2xl lg:h-auto" />
        <Skeleton className="h-64 rounded-2xl" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    </div>
  )
}
