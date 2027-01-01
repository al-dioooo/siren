import { Skeleton } from "@/components/ui/skeleton"

export function CommandSkeleton() {
  return (
    <div className="flex flex-1 flex-col lg:h-[calc(100svh-3.5rem)] lg:flex-none" role="status" aria-label="Memuat Command">
      <Skeleton className="h-[46svh] rounded-none lg:h-auto lg:flex-1" />
      <div className="space-y-2 border-t bg-card px-5 py-3">
        <Skeleton className="h-8 w-96 max-w-full" />
        {Array.from({ length: 7 }, (_, i) => (
          <Skeleton key={i} className="h-6 w-full" />
        ))}
      </div>
    </div>
  )
}
