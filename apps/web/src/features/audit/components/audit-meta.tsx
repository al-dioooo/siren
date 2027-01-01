import Link from "next/link"
import type { ReactNode } from "react"
import { RULE_LABELS, type RuleType, type Severity } from "@siren/shared/constants"
import { SEVERITY_LABELS, STATUS_LABELS } from "@/components/shared"
import { formatPosition } from "@/lib/format"
import { formatDateTime } from "@/lib/relative-time"

const number = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 })

const KEY_LABELS: Record<string, string> = {
  agencyCode: "Agency",
  alertId: "Alert",
  alerts: "Alert",
  bytes: "Ukuran",
  candidates: "Kandidat",
  caseCode: "Case",
  caseId: "Case",
  cases: "Case",
  cog: "Arah",
  created: "Alert baru",
  deduped: "Duplikat",
  fileName: "Berkas",
  fromStatus: "Status sebelumnya",
  invalid: "Tidak valid",
  mapEmbedded: "Peta disertakan",
  mmsi: "MMSI",
  positions: "Posisi",
  reason: "Alasan",
  reset: "Data lama dihapus",
  ruleType: "Pelanggaran",
  severity: "Severity",
  sizeBytes: "Ukuran",
  sog: "Kecepatan",
  source: "Sumber",
  timestamp: "Waktu posisi",
  vessels: "Kapal",
  windowStart: "Dihitung sejak",
}

const agency = (code: unknown) => String(code).replace("_", " ")
const status = (value: unknown) => STATUS_LABELS[value as keyof typeof STATUS_LABELS] ?? String(value)
const size = (bytes: unknown) => (Number(bytes) < 1_048_576 ? `${number.format(Number(bytes) / 1024)} KB` : `${number.format(Number(bytes) / 1_048_576)} MB`)

const FORMATTERS: Record<string, (value: unknown) => string> = {
  agencyCode: agency,
  bytes: size,
  cog: (value) => `${value}°`,
  // MMSI adalah identitas, bukan jumlah: jangan diberi pemisah ribuan.
  mmsi: String,
  fromStatus: status,
  ruleType: (value) => RULE_LABELS[value as RuleType] ?? String(value),
  severity: (value) => SEVERITY_LABELS[value as Severity] ?? String(value),
  sizeBytes: size,
  sog: (value) => `${number.format(Number(value))} knot`,
  timestamp: (value) => formatDateTime(String(value)),
  windowStart: (value) => formatDateTime(String(value)),
}

function formatValue(key: string, value: unknown): string {
  if (value === null || value === undefined) return "Tidak ada"
  const format = FORMATTERS[key]
  if (format) return format(value)
  if (typeof value === "boolean") return value ? "Ya" : "Tidak"
  if (typeof value === "number") return number.format(value)
  return typeof value === "string" ? value : JSON.stringify(value)
}

/** Tautan di dalam baris yang seluruhnya tautan harus berada di atasnya. */
function RecordLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link href={href} className="relative z-10 underline underline-offset-4 outline-none hover:text-primary-ink focus-visible:ring-2 focus-visible:ring-ring">{children}</Link>
}

/** Gabungkan pasangan asal dan tujuan, sisanya label dan nilai apa adanya. */
function describe(meta: Record<string, unknown>): [label: string, value: ReactNode][] {
  const { fromAgency, toAgency, fromStatus, toStatus, lat, lng, caseId, caseCode, alertId, ...rest } = meta
  const items: [string, ReactNode][] = []
  if (toAgency !== undefined) items.push(["Agency", fromAgency ? `${agency(fromAgency)} ke ${agency(toAgency)}` : agency(toAgency)])
  if (toStatus !== undefined) items.push(["Status", `${status(fromStatus)} ke ${status(toStatus)}`])
  else if (fromStatus !== undefined) rest.fromStatus = fromStatus
  if (typeof caseId === "string") items.push(["Case", <RecordLink key="case" href={`/dashboard/cases/${caseId}`}>{String(caseCode ?? caseId)}</RecordLink>])
  else if (caseCode !== undefined) rest.caseCode = caseCode
  if (typeof alertId === "string") items.push(["Alert", <RecordLink key="alert" href={`/dashboard/alerts/${alertId}`}>{alertId}</RecordLink>])
  if (typeof lat === "number" && typeof lng === "number") items.push(["Posisi", formatPosition(lat, lng)])
  for (const [key, value] of Object.entries(rest)) items.push([KEY_LABELS[key] ?? key, formatValue(key, value)])
  return items
}

/** metaJson sebagai pasangan label dan nilai. */
export function AuditMeta({ meta }: { meta: Record<string, unknown> }) {
  const items = describe(meta)
  if (items.length === 0) return <span className="text-muted-foreground">Tidak ada rincian</span>
  return (
    <dl className="flex flex-wrap gap-x-4 gap-y-1">
      {items.map(([label, value]) => (
        <div key={label} className="flex min-w-0 gap-1.5">
          <dt className="shrink-0 text-muted-foreground">{label}</dt>
          <dd className="wrap-anywhere min-w-0 tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
