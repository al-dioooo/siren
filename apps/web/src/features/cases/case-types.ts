import type { AgencyCode, AlertStatus, CaseStatus, RuleType, Severity } from "@siren/shared/constants"

export interface CaseSummary {
  id: string
  caseCode: string
  status: CaseStatus
  vessel: { name: string | null; mmsi: string; flag: string | null }
  agencyCode: AgencyCode
  alert: { id: string; ruleType: RuleType; severity: Severity }
  createdAt: string
}

export interface CaseUpdate {
  id: string
  kind: "note" | "status_change" | "handoff" | "attachment"
  body: string | null
  fromStatus: CaseStatus | null
  toStatus: CaseStatus | null
  authorName: string
  createdAt: string
}

export interface CaseAttachment {
  id: string
  fileName: string
  mimeType: string
  sizeBytes: number
  uploaderName: string
  /** Kosong bila storage gagal membuat tautan sementara. */
  url: string | null
  createdAt: string
}

export interface CaseDetail {
  id: string
  caseCode: string
  status: CaseStatus
  allowedTransitions: CaseStatus[]
  vessel: { id: string; mmsi: string; name: string | null; flag: string | null; vesselType: string | null }
  agency: { id: string; code: AgencyCode; name: string }
  openedBy: { name: string }
  alert: {
    id: string
    ruleType: RuleType
    severity: Severity
    status: AlertStatus
    lat: number
    lng: number
    agencyCode: AgencyCode | null
    createdAt: string
  }
  /** Kronologis, terlama lebih dulu. */
  updates: CaseUpdate[]
  attachments: CaseAttachment[]
  createdAt: string
}
