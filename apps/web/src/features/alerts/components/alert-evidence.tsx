import { Facts, Panel } from "@/components/shared"
import { formatPosition } from "@/lib/format"
import { formatDateTime } from "@/lib/relative-time"
import type { AlertDetail } from "../alert-types"

const EVIDENCE_LABELS: Record<string, string> = {
  gapHours: "Durasi gap (jam)",
  thresholdHours: "Ambang gap (jam)",
  lastSeenAt: "Terakhir terlihat",
  lastSeenZone: "Zona terakhir terlihat",
  reappearedAt: "Muncul kembali",
  resumeAt: "Muncul kembali",
  resumePosition: "Posisi muncul kembali",
  wppZone: "Zona WPP",
  zone: "Zona terdeteksi",
  zoneName: "Nama zona",
  licensedWpp: "WPP berizin",
  foreign: "Kapal asing",
  insideEez: "Di dalam ZEE",
  distanceToBoundaryNm: "Jarak ke batas (mil laut)",
  position: "Posisi terdeteksi",
  observedAt: "Waktu terdeteksi",
  mpaName: "Kawasan konservasi",
  startAt: "Mulai",
  endAt: "Selesai",
  durationMinutes: "Durasi (menit)",
  durationHours: "Durasi (jam)",
  distanceMeters: "Jarak (meter)",
  distanceM: "Jarak (meter)",
  otherVesselMmsi: "MMSI kapal lawan",
  partnerMmsi: "MMSI kapal lawan",
  partnerVessels: "Kapal terlibat",
  midpoint: "Titik pertemuan",
  avgSog: "Kecepatan rata-rata (kn)",
  avgSogKnots: "Kecepatan rata-rata (kn)",
  observedSogKnots: "Kecepatan teramati (kn)",
  vesselType: "Tipe kapal",
  declaredType: "Tipe terdaftar",
  pattern: "Pola gerak",
  observedPattern: "Pola gerak",
  samplesInFishingBand: "Sampel di kecepatan tangkap",
  sharpTurns: "Belokan tajam",
  flag: "Bendera",
  vesselFlag: "Bendera",
  mmsi: "MMSI",
  source: "Sumber data",
  gfwPayload: "Data Global Fishing Watch",
  note: "Catatan",
  routing: "Agency tujuan awal",
  thresholds: "Ambang deteksi",
  maxSogKnots: "Kecepatan maks. (kn)",
  minMinutes: "Durasi min. (menit)",
  maxDistanceM: "Jarak maks. (meter)",
  minHours: "Durasi min. (jam)",
  sogMin: "Kecepatan min. (kn)",
  sogMax: "Kecepatan maks. (kn)",
  minTurns: "Belokan min.",
  turnDeltaDeg: "Sudut belokan min. (°)",
}

const VALUE_LABELS: Record<string, string> = {
  "fishing-like": "Menyerupai penangkapan ikan",
  position_proximity: "Kedekatan posisi AIS",
  gfw_event: "Global Fishing Watch",
}

const number = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 })
const ISO_TIME = /^\d{4}-\d{2}-\d{2}T/
/** ID basis data (ruleId, vesselId, id) tidak berarti apa pun bagi operator. */
const INTERNAL_KEY = /^id$|Id$/

interface Line {
  label: string
  text: string
}

function humanizeKey(key: string): string {
  const words = key.replace(/_/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase()
  return EVIDENCE_LABELS[key] ?? words.charAt(0).toUpperCase() + words.slice(1)
}

function formatScalar(value: unknown): string {
  if (typeof value === "number") return number.format(value)
  if (typeof value === "boolean") return value ? "Ya" : "Tidak"
  const text = String(value)
  return ISO_TIME.test(text) ? formatDateTime(text) : (VALUE_LABELS[text] ?? text)
}

/** Ratakan nilai bertingkat menjadi baris "label nilai"; nilai kosong dilewati. */
function toLines(value: unknown, path: string[] = []): Line[] {
  if (value === null || value === "") return []
  if (typeof value !== "object") return [{ label: path.join(", "), text: formatScalar(value) }]
  if (Array.isArray(value)) return value.flatMap((item) => toLines(item, path))
  const fields = value as Record<string, unknown>
  if (typeof fields.lat === "number" && typeof fields.lng === "number") return [{ label: path.join(", "), text: formatPosition(fields.lat, fields.lng) }]
  return Object.entries(fields)
    .filter(([key]) => !INTERNAL_KEY.test(key))
    .flatMap(([key, item]) => toLines(item, [...path, humanizeKey(key)]))
}

/** Evidence bebas-skema menjadi pasangan label dan baris nilai. */
export function evidenceEntries(evidence: Record<string, unknown>): [label: string, lines: Line[]][] {
  return Object.entries(evidence)
    .filter(([key, value]) => !INTERNAL_KEY.test(key) && !(key === "licensedWpp" && value !== null && !String(value).startsWith("WPP-")))
    .map(([key, value]) => {
      // Alasan routing memuat ID aturan internal; yang berguna hanya agency-nya.
      if (key === "routing") return [humanizeKey(key), toLines((value as { agencyCode: string }).agencyCode.replace("_", " "))]
      return [humanizeKey(key), toLines(value)]
    })
}

export function AlertEvidence({ alert }: { alert: AlertDetail }) {
  return (
    <Panel title="Bukti deteksi">
      <Facts
        columns={2}
        items={[
          ["Koordinat", `${alert.lat.toFixed(5)}, ${alert.lng.toFixed(5)}`],
          ["Zona", alert.wppZone && [...new Set([alert.wppZone.zoneId, alert.wppZone.name])].join(", ")],
          ...evidenceEntries(alert.evidenceJson).map(
            ([label, lines]) =>
              [
                label,
                lines.length > 0 &&
                  lines.map((line, i) => (
                    <span key={i} className="block">
                      {line.label && <span className="font-normal text-muted-foreground">{line.label} </span>}
                      {line.text}
                    </span>
                  )),
              ] as const,
          ),
        ]}
      />
    </Panel>
  )
}
