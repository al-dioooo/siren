import { CASE_STATUSES, type CaseStatus } from "@siren/shared/constants"
import { STATUS_LABELS } from "@/components/shared"
import { formatDateTime } from "@/lib/relative-time"
import { cn } from "@/lib/utils"
import type { CaseDetail } from "../case-types"

/**
 * Peta alur case. Dari In progress ada dua jalan ke Closed: lewat Resolved atau
 * langsung, jadi jalur kedua digambar sebagai cabang dan jalur yang benar-benar
 * ditempuh dibaca dari riwayat perubahan status.
 */
export function CaseWorkflow({ kasus }: { kasus: CaseDetail }) {
  const { status, allowedTransitions, updates, createdAt } = kasus
  const lastChangeTo = (target: CaseStatus) => updates.findLast((u) => u.kind === "status_change" && u.toStatus === target)
  const closedFrom = status === "closed" ? lastChangeTo("closed")?.fromStatus : undefined
  const direct = closedFrom === "in_progress"

  const reached: Record<CaseStatus, boolean> = {
    opened: true,
    in_progress: status !== "opened",
    resolved: status === "resolved" || closedFrom === "resolved",
    closed: status === "closed",
  }
  /** Garis dari status ini ke status berikutnya di baris utama sudah ditempuh. */
  const passed: Record<CaseStatus, boolean> = {
    opened: reached.in_progress,
    in_progress: reached.resolved,
    resolved: closedFrom === "resolved",
    closed: false,
  }

  const note = (step: CaseStatus) => {
    if (reached[step]) {
      const at = step === "opened" ? createdAt : lastChangeTo(step)?.createdAt
      return at ? formatDateTime(at) : "Waktu tidak tercatat"
    }
    if (allowedTransitions.includes(step)) return allowedTransitions.length > 1 ? "Pilihan berikutnya" : "Langkah berikutnya"
    if (status === "closed") return direct ? "Dilewati" : "Tidak tercatat"
    return null
  }

  const branchLabel = direct ? "ditutup langsung" : status === "opened" || status === "in_progress" ? "bisa langsung ditutup" : null

  return (
    <div className="relative pt-9">
      <div
        aria-hidden="true"
        className={cn(
          "absolute top-2 left-[calc(25%+7px)] h-7 w-[calc(50%+2px)] rounded-t-xl border-x-2 border-t-2 transition-colors duration-300",
          direct ? "border-foreground" : "border-input",
        )}
      />
      {branchLabel && (
        <span className="absolute top-0 left-[calc(50%+8px)] -translate-x-1/2 whitespace-nowrap bg-card px-2 text-muted-foreground text-xs">{branchLabel}</span>
      )}
      <ol className="grid grid-cols-4">
        {CASE_STATUSES.map((step, i) => {
          const current = step === status
          return (
            <li key={step} aria-current={current ? "step" : undefined} className="relative pr-2">
              {i < CASE_STATUSES.length - 1 && (
                <span aria-hidden="true" className="absolute top-[7px] right-0 left-4 h-0.5 bg-input">
                  <span
                    className={cn(
                      "absolute inset-0 origin-left bg-foreground transition-transform duration-300 ease-(--ease-out-expo)",
                      passed[step] ? "scale-x-100" : "scale-x-0",
                    )}
                  />
                </span>
              )}
              <span
                aria-hidden="true"
                className={cn(
                  "relative block size-4 rounded-full border-2 bg-card transition-colors duration-300",
                  reached[step] ? "border-foreground bg-foreground" : allowedTransitions.includes(step) ? "border-foreground" : "border-input",
                  current && "outline-2 outline-primary-ink outline-offset-2",
                )}
              />
              <p className={cn("mt-2.5 whitespace-nowrap", current ? "font-semibold" : !reached[step] && "text-muted-foreground")}>{STATUS_LABELS[step]}</p>
              <p className="text-muted-foreground text-xs tabular-nums">{note(step)}</p>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
