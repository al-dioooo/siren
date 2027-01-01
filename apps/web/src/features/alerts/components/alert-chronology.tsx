import Link from "next/link"
import type { ReactNode } from "react"
import { AgencyTag, Panel, STATUS_LABELS, Timeline, type TimelineItem } from "@/components/shared"
import { formatDateTime } from "@/lib/relative-time"
import type { AlertDetail } from "../alert-types"
import { startLabel } from "../finding"

type AuditEntry = AlertDetail["auditTrail"][number]

const ACTION_LABELS: Record<string, string> = {
  "alert.dispatch": "Di-dispatch",
  "alert.escalate": "Dieskalasi",
  "alert.false_positive": "Ditandai false positive",
}

function text(meta: AuditEntry["metaJson"], key: string): string | null {
  const value = meta[key]
  return typeof value === "string" && value ? value : null
}

function auditItem({ id, action, actorName, metaJson, createdAt }: AuditEntry): TimelineItem & { at: string } {
  const caseId = text(metaJson, "caseId")
  const from = text(metaJson, "fromAgency")
  const to = text(metaJson, "toAgency")
  const reason = text(metaJson, "reason")
  const lines: ReactNode[] = [
    to && <>{from && <>Dari <AgencyTag code={from} /> </>}ke <AgencyTag code={to} /></>,
    caseId && <>Membuka <CaseLink id={caseId} code={text(metaJson, "caseCode") ?? "case"} /></>,
    reason && <span className="text-foreground">{reason}</span>,
    actorName && <>Oleh {actorName}</>,
  ].filter(Boolean)
  return {
    id,
    at: createdAt,
    time: formatDateTime(createdAt),
    label: <span className="font-semibold">{ACTION_LABELS[action] ?? action}</span>,
    detail: lines.length > 0 && lines.map((line, i) => <div key={i} className="break-words">{line}</div>),
  }
}

function CaseLink({ id, code }: { id: string; code: string }) {
  return (
    <Link href={`/dashboard/cases/${id}`} className="rounded-sm text-foreground tabular-nums underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring">
      {code}
    </Link>
  )
}

/** Langkah terakhir: apa yang ditunggu, atau sampai mana case-nya. */
function currentItem({ status, case: linked, auditTrail }: AlertDetail): TimelineItem[] {
  if (status === "new") return [{ id: "now", time: "Kini", label: auditTrail.length > 0 ? "Menunggu dispatch" : "Belum ada tindakan", pending: true }]
  if (linked && (status === "in_progress" || status === "resolved")) {
    return [{ id: "now", time: "Kini", label: <><CaseLink id={linked.id} code={linked.caseCode} /> {STATUS_LABELS[status].toLowerCase()}</> }]
  }
  return []
}

export function AlertChronology({ alert }: { alert: AlertDetail }) {
  const { eventStartAt, createdAt } = alert
  const events = [
    ...(eventStartAt ? [{ id: "start", at: eventStartAt, time: formatDateTime(eventStartAt), label: startLabel(alert.ruleType) }] : []),
    { id: "created", at: createdAt, time: formatDateTime(createdAt), label: "Alert dibuat" },
    ...alert.auditTrail.map(auditItem),
  ].sort((a, b) => Date.parse(a.at) - Date.parse(b.at))

  return (
    <Panel title="Kronologi">
      <Timeline items={[...events, ...currentItem(alert)]} />
    </Panel>
  )
}
