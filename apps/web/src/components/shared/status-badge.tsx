import { CircleCheck, CircleDot, CirclePlay, CircleSlash, FolderOpen, Lock, Send, type LucideIcon } from "lucide-react"
import type { AlertStatus, CaseStatus } from "@siren/shared/constants"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

type Status = AlertStatus | CaseStatus

export const STATUS_LABELS: Record<Status, string> = {
  new: "New",
  dispatched: "Dispatched",
  in_progress: "In progress",
  resolved: "Resolved",
  false_positive: "False positive",
  opened: "Opened",
  closed: "Closed",
}

/** Tombol yang menghasilkan sebuah status memakai ikon status itu. */
export const STATUS_ICONS: Record<Status, LucideIcon> = {
  new: CircleDot,
  dispatched: Send,
  in_progress: CirclePlay,
  resolved: CircleCheck,
  false_positive: CircleSlash,
  opened: FolderOpen,
  closed: Lock,
}

/** Hanya yang menunggu tindakan berwarna violet; yang selesai tanpa hasil diredupkan. */
const TONE: Partial<Record<Status, string>> = {
  new: "text-primary-ink",
  resolved: "text-success-foreground",
  false_positive: "text-muted-foreground",
  closed: "text-muted-foreground",
}

export function StatusBadge({ status, className }: { status: Status; className?: string }) {
  const Icon = STATUS_ICONS[status]
  return (
    <Badge variant="outline" size="lg" className={cn("bg-transparent dark:bg-transparent", TONE[status], className)}>
      <Icon aria-hidden="true" />
      {STATUS_LABELS[status]}
    </Badge>
  )
}
