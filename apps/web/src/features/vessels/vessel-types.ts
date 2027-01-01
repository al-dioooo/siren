import type { AlertStatus, RuleType, Severity } from "@siren/shared/constants"

interface VesselIdentity {
  id: string
  mmsi: string
  name: string | null
  /** Kode negara tiga huruf, mis. IDN. */
  flag: string | null
  vesselType: string | null
}

export interface VesselRow extends VesselIdentity {
  imo: string | null
  /** Kode zona, mis. WPP-711. */
  licensedWpp: string | null
  alertCount: number
}

export interface VesselAlert {
  id: string
  ruleType: RuleType
  severity: Severity
  status: AlertStatus
  agencyCode: string | null
  createdAt: string
}

export interface VesselDetail extends VesselIdentity {
  imo: string | null
  licensedWpp: { zoneId: string; name: string } | null
  lastPosition: { lat: number; lng: number; timestamp: string; sog: number | null } | null
  positionCount: number
  /** Alert terbaru, dibatasi API. */
  alerts: VesselAlert[]
}

export interface DarkVessel {
  vessel: VesselIdentity
  /** Posisi terakhir sebelum sinyal hilang. */
  lastSeenAt: string
  /** Posisi pertama setelah sinyal kembali. */
  resumeAt: string
  lastKnownPosition: { lat: number; lng: number }
}
