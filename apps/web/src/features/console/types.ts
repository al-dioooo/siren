export interface VesselPosition {
  lat: number
  lng: number
  sog: number | null
  cog: number | null
  timestamp: string
}

export interface TestVessel {
  id: string
  mmsi: string
  name: string | null
  flag: string | null
  vesselType: string | null
  lastPosition: VesselPosition | null
}

export interface SeedCounts {
  vessels: number
  positions: number
  alerts: number
  cases: number
}

export interface EngineRunResult {
  windowStart: string
  candidates: number
  created: number
  deduped: number
  invalid: number
}
