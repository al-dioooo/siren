import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import { formatCount, formatShare } from "../summary"

const TONE: Record<"detection" | "jurisdiction", string> = {
  detection: "bg-detection",
  jurisdiction: "bg-jurisdiction",
}

/** Peringkat dengan label dan angka di tiap batang, tanpa legenda. */
export function ShareBars({
  items,
  total,
  tone,
}: {
  /** Terurut dari yang terbanyak. */
  items: { id: string; label: ReactNode; count: number }[]
  total: number
  tone: keyof typeof TONE
}) {
  const max = items[0]?.count ?? 0
  return (
    <ol className="space-y-3.5">
      {items.map(({ id, label, count }) => (
        <li key={id}>
          <div className="mb-1.5 flex items-baseline justify-between gap-4">
            <span className="min-w-0">{label}</span>
            <span className="shrink-0 tabular-nums">
              <span className="font-semibold">{formatCount(count)}</span>
              <span className="ml-2 inline-block w-10 text-right text-muted-foreground">{formatShare(count / total)}</span>
            </span>
          </div>
          <div aria-hidden="true" className="h-2.5 rounded-sm bg-muted">
            <div className={cn("h-full rounded-sm", TONE[tone])} style={{ width: `${(count / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ol>
  )
}
