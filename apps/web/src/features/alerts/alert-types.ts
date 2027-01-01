import type { AgencyCode, AlertStatus, RuleType, Severity, WppZoneId } from "@siren/shared/constants"
import type { TimedTrack } from "@/components/map/track"

/** Baris GET /api/v1/alerts. */
export interface AlertSummary {
  id: string
  ruleType: RuleType
  severity: Severity
  status: AlertStatus
  lat: number
  lng: number
  createdAt: string
  /** Awal kejadian; null bila rule tidak mencatatnya. */
  eventStartAt: string | null
  vessel: { name: string | null; mmsi: string; flag: string | null }
  agencyCode: AgencyCode | null
  wppZone: WppZoneId | null
}

/** GET /api/v1/alerts/:id. */
export interface AlertDetail {
  id: string
  ruleType: RuleType
  severity: Severity
  status: AlertStatus
  lat: number
  lng: number
  evidenceJson: Record<string, unknown>
  explanation: string | null
  createdAt: string
  eventStartAt: string | null
  vessel: {
    id: string
    mmsi: string
    imo: string | null
    name: string | null
    flag: string | null
    vesselType: string | null
  }
  agency: { id: string; code: AgencyCode; name: string } | null
  wppZone: { zoneId: WppZoneId; name: string } | null
  case: { id: string; caseCode: string; status: string } | null
  citations: Array<{ lawRef: string; title: string; body: string; sourceUrl: string }>
  track: TimedTrack
  auditTrail: Array<{
    id: string
    action: string
    actorName: string | null
    metaJson: Record<string, unknown>
    createdAt: string
  }>
}

/** Pelaku saat ini, menentukan aksi mana yang boleh. */
export interface AlertViewer {
  agencyCode: AgencyCode | null
  isAdmin: boolean
}
