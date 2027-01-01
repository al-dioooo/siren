import type { ReactNode } from "react"
import type { Severity } from "@siren/shared/constants"
import { cn } from "@/lib/utils"

export const SEVERITY_LABELS: Record<Severity, string> = {
  critical: "Critical",
  high: "High",
  medium: "Medium",
  low: "Low",
}

const SHAPES: Record<Severity, ReactNode> = {
  critical: <path d="M5 1h6l4 4v6l-4 4H5l-4-4V5z" />,
  high: <path d="M8 1.2 15.2 14.4H.8z" />,
  medium: <path d="M8 .8 15.2 8 8 15.2.8 8z" />,
  low: <circle cx="8" cy="8" r="6.4" />,
}

const MARK_CLASS: Record<Severity, string> = {
  critical: "text-severity-critical",
  high: "text-severity-high",
  medium: "text-severity-medium",
  low: "text-severity-low",
}

const INK_CLASS: Record<Severity, string> = {
  critical: "text-severity-critical-ink",
  high: "text-severity-high-ink",
  medium: "text-severity-medium-ink",
  low: "text-severity-low-ink",
}

/** Tiap severity punya bentuk sendiri, jadi tetap terbaca tanpa warna. Dekoratif: beri label di luar. */
export function SeverityMark({ severity, className }: { severity: Severity; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor" className={cn("size-3 shrink-0", MARK_CLASS[severity], className)}>
      {SHAPES[severity]}
    </svg>
  )
}

export function SeverityLabel({ severity, className }: { severity: Severity; className?: string }) {
  return (
    <span className={cn("inline-flex shrink-0 items-center gap-1.5 font-semibold", INK_CLASS[severity], className)}>
      <SeverityMark severity={severity} />
      {SEVERITY_LABELS[severity]}
    </span>
  )
}
