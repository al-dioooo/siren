import { RULE_LABELS } from "@siren/shared/constants"
import { AgencyTag, SeverityLabel, StatusBadge } from "@/components/shared"
import type { AlertDetail } from "../alert-types"
import { describeFinding } from "../finding"

/** Pembuka detail di bawah nama kapal: severity, status, lalu temuan dalam satu kalimat. */
export function AlertLead({ alert }: { alert: AlertDetail }) {
  return (
    <>
      <span className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <SeverityLabel severity={alert.severity} />
        <StatusBadge status={alert.status} />
        <span>{RULE_LABELS[alert.ruleType] ?? alert.ruleType}</span>
        <AgencyTag code={alert.agency?.code ?? null} />
      </span>
      <span className="mt-2.5 block text-balance text-foreground text-lg leading-snug">{describeFinding(alert)}</span>
    </>
  )
}
