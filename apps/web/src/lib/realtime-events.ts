// Kontrak event antar-komponen client (subscriber ke peta dan indikator Live).
// CustomEvent di window: tanpa context provider, komponen tetap terpisah.
import type { Severity } from "@siren/shared/constants"

export const RT_ALERT_EVENT = "siren:rt-alert"
export const RT_STATUS_EVENT = "siren:rt-status"
export const ALERT_SELECT_EVENT = "siren:alert-select"
export const ALERT_DISPATCHED_EVENT = "siren:alert-dispatched"
export const ASSISTANT_OPEN_EVENT = "siren:assistant-open"
export const TUTORIAL_REPLAY_EVENT = "siren:tutorial-replay"

export interface RtAlertDetail {
  id: string
  lat: number
  lng: number
  severity: Severity
}

export interface RtStatusDetail {
  status: "live" | "idle"
}

export function emitRtAlert(detail: RtAlertDetail) {
  window.dispatchEvent(new CustomEvent(RT_ALERT_EVENT, { detail }))
}

/** Pilih alert di Command. False bila tidak ada yang bisa menampilkannya, jadi pemanggil membuka halaman detail. */
export function requestAlertSelect(id: string): boolean {
  return !window.dispatchEvent(new CustomEvent<string>(ALERT_SELECT_EVENT, { detail: id, cancelable: true }))
}

/** Dispatch berhasil: peta yang menampilkan alert ini melepas satu cincin sonar. */
export function emitAlertDispatched(id: string) {
  window.dispatchEvent(new CustomEvent<string>(ALERT_DISPATCHED_EVENT, { detail: id }))
}

export function emitRtStatus(detail: RtStatusDetail) {
  window.dispatchEvent(new CustomEvent(RT_STATUS_EVENT, { detail }))
}
