import Link from "next/link"
import { RULE_LABELS } from "@siren/shared/constants"
import { AgencyTag, Panel, SeverityLabel, StatusBadge } from "@/components/shared"
import { formatDateTime } from "@/lib/relative-time"
import type { VesselAlert } from "../vessel-types"

/** Riwayat alert satu kapal, terbaru di atas. Seluruh baris membuka alert. */
export function VesselAlerts({ alerts }: { alerts: VesselAlert[] }) {
  return (
    <Panel title="Riwayat alert" flush actions={alerts.length > 0 && <p className="text-muted-foreground tabular-nums">{alerts.length} terbaru</p>}>
      {alerts.length === 0 ? (
        <p className="px-5 pb-5 text-muted-foreground">Belum ada alert untuk kapal ini. Pelanggaran yang terdeteksi akan tercatat di sini.</p>
      ) : (
        <ul>
          {alerts.map((alert) => (
            <li
              key={alert.id}
              className="relative grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 border-t px-5 py-3 hover:bg-accent md:grid-cols-[5.5rem_minmax(0,1fr)_6rem_7.5rem_11.5rem]"
            >
              <SeverityLabel severity={alert.severity} />
              <Link
                href={`/dashboard/alerts/${alert.id}`}
                className="font-medium outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset max-md:order-first max-md:col-span-2"
              >
                {RULE_LABELS[alert.ruleType] ?? alert.ruleType}
              </Link>
              <AgencyTag code={alert.agencyCode} className="max-md:order-last max-md:text-right" />
              <span className="max-md:text-right"><StatusBadge status={alert.status} /></span>
              <time dateTime={alert.createdAt} className="text-muted-foreground tabular-nums md:text-right">{formatDateTime(alert.createdAt)}</time>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  )
}
