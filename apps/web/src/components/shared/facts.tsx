import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

/** Pasangan label dan nilai dengan garis pemisah. Nilai kosong tampil sebagai "Tidak ada". */
export function Facts({
  items,
  columns = 1,
  className,
}: {
  items: ReadonlyArray<readonly [label: string, value: ReactNode]>
  columns?: 1 | 2
  className?: string
}) {
  return (
    <dl className={cn("grid gap-x-8", columns === 2 && "sm:grid-cols-2", className)}>
      {items.map(([label, value]) => (
        <div key={label} className="flex min-w-0 items-baseline justify-between gap-4 border-b py-2">
          <dt className="shrink-0 text-muted-foreground">{label}</dt>
          <dd className="min-w-0 break-words text-right font-medium tabular-nums">
            {value === null || value === undefined || value === "" ? <span className="font-normal text-muted-foreground">Tidak ada</span> : value}
          </dd>
        </div>
      ))}
    </dl>
  )
}
