import { RULE_LABELS } from "@siren/shared/constants"
import type { AlertDetail } from "./alert-types"

/** "6 jam 12 menit" dari menit. */
function duration(minutes: number): string {
  const whole = Math.round(minutes)
  const hours = Math.floor(whole / 60)
  const rest = whole % 60
  return [hours && `${hours} jam`, rest && `${rest} menit`].filter(Boolean).join(" ") || "kurang dari 1 menit"
}

/** Satu kalimat temuan dari evidence. Evidence bebas-skema, jadi tiap field dicek. */
export function describeFinding(alert: AlertDetail): string {
  const e = alert.evidenceJson
  const num = (key: string) => (typeof e[key] === "number" ? (e[key] as number) : null)
  const str = (key: string) => (typeof e[key] === "string" ? (e[key] as string) : null)
  const flag = str("vesselFlag") ?? alert.vessel.flag
  // Word joiner: kode zona tidak boleh patah di tanda hubungnya.
  const zone = (str("zone") ?? alert.wppZone?.zoneId)?.replace("-", "-\u2060")

  switch (alert.ruleType) {
    case "ais_gap": {
      const hours = num("gapHours")
      return hours ? `Sinyal AIS hilang selama ${duration(hours * 60)}${zone ? ` di ${zone}` : ""}.` : "Sinyal AIS hilang melebihi ambang batas."
    }
    case "zone_violation":
      return flag && flag !== "IDN"
        ? `Kapal berbendera ${flag} beroperasi${zone ? ` di ${zone}` : " di perairan Indonesia"}.`
        : `Kapal beroperasi${zone ? ` di ${zone},` : ""} di luar zona izinnya.`
    case "loitering_mpa": {
      const minutes = num("durationMinutes")
      const sog = num("avgSogKnots")
      const place = str("mpaName") ?? "kawasan konservasi"
      return `Kapal bertahan di ${place}${minutes ? ` selama ${duration(minutes)}` : ""}${sog !== null ? ` dengan kecepatan rata-rata ${sog.toLocaleString("id-ID")} knot` : ""}.`
    }
    case "suspicious_encounter": {
      const hours = num("durationHours")
      const distance = num("distanceM")
      return `Kapal berdampingan dengan kapal lain${distance ? ` sejauh ${Math.round(distance)} meter` : ""}${hours ? ` selama ${duration(hours * 60)}` : ""}.`
    }
    case "behavior_mismatch":
      return `Kapal terdaftar sebagai ${str("declaredType") ?? alert.vessel.vesselType ?? "non-penangkap"}, tetapi bergerak seperti kapal penangkap ikan.`
    default:
      return RULE_LABELS[alert.ruleType] ?? alert.ruleType
  }
}

const START_LABELS: Record<AlertDetail["ruleType"], string> = {
  ais_gap: "Sinyal AIS terakhir",
  zone_violation: "Terlihat di zona",
  loitering_mpa: "Mulai melambat",
  suspicious_encounter: "Mulai berdampingan",
  behavior_mismatch: "Pola gerak berubah",
}

/** Nama awal kejadian untuk kronologi. */
export function startLabel(ruleType: AlertDetail["ruleType"]): string {
  return START_LABELS[ruleType] ?? "Kejadian dimulai"
}
