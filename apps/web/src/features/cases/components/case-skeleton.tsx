import { Skeleton } from "@/components/ui/skeleton"

/** Kerangka detail case dengan susunan yang sama seperti halaman jadinya. */
export function CaseSkeleton() {
  return (
    <div className="mx-auto w-full max-w-360 px-4 pt-5 pb-10 md:px-6" role="status" aria-label="Memuat case">
      <Skeleton className="mb-3 h-4 w-16" />
      <Skeleton className="mb-2 h-8 w-80 max-w-full" />
      <Skeleton className="mb-5 h-4 w-64 max-w-full" />
      <div className="space-y-4">
        <Skeleton className="h-52 w-full rounded-2xl" />
        <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
          <Skeleton className="h-96 w-full rounded-2xl" />
          <div className="grid gap-4 md:max-xl:grid-cols-2">
            <Skeleton className="h-52 w-full rounded-2xl" />
            <Skeleton className="h-52 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    </div>
  )
}
