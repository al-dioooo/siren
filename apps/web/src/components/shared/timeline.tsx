import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

export interface TimelineItem {
  id: string
  time: ReactNode
  label: ReactNode
  /** Keterangan kedua, mis. nama pelaku atau alasan. */
  detail?: ReactNode
  /** Menunggu = titik kosong: belum ada yang terjadi. */
  pending?: boolean
}

/** Kronologi vertikal, terlama di atas. `compact` untuk kartu sempit. */
export function Timeline({ items, compact = false, className }: { items: readonly TimelineItem[]; compact?: boolean; className?: string }) {
  return (
    <ol className={className}>
      {items.map((item, i) => {
        const last = i === items.length - 1
        return (
          <li
            key={item.id}
            className={cn("relative grid gap-x-3", compact ? "grid-cols-[0.625rem_3rem_1fr] pb-2 last:pb-0" : "grid-cols-[0.625rem_1fr] pb-4 last:pb-0")}
          >
            {!last && <span aria-hidden="true" className="absolute top-4 -bottom-1 left-1 w-0.5 bg-input" />}
            <span
              aria-hidden="true"
              className={cn("relative mt-[0.3125rem] size-2.5 rounded-full border-2 border-foreground", !item.pending && "bg-foreground")}
            />
            {compact && <span className="text-muted-foreground tabular-nums">{item.time}</span>}
            <div className="min-w-0">
              <div className={cn(compact && last && "font-semibold")}>{item.label}</div>
              {item.detail && <div className="text-muted-foreground">{item.detail}</div>}
              {!compact && <div className="text-muted-foreground text-xs tabular-nums">{item.time}</div>}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
