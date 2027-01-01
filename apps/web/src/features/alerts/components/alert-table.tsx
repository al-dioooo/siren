import Link from "next/link"
import { RULE_LABELS } from "@siren/shared/constants"
import { AgencyTag, SeverityLabel, StatusBadge } from "@/components/shared"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { vesselLabel } from "@/lib/format"
import { formatDateTime, relativeTime } from "@/lib/relative-time"
import type { AlertSummary } from "../alert-types"
import { RowDispatch } from "./row-dispatch"

/** Antrean alert. Di bawah `lg` tiap baris menjadi blok bertumpuk dengan isi yang sama. */
export function AlertTable({ alerts }: { alerts: AlertSummary[] }) {
  return (
    <Table className="max-lg:block">
      <TableHeader className="max-lg:sr-only">
        <TableRow className="hover:bg-transparent!">
          <TableHead className="pl-5">Severity</TableHead>
          <TableHead>Kapal</TableHead>
          <TableHead>Pelanggaran</TableHead>
          <TableHead>Zona</TableHead>
          <TableHead>Agency</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Waktu</TableHead>
          <TableHead className="pr-5"><span className="sr-only">Aksi</span></TableHead>
        </TableRow>
      </TableHeader>
      <TableBody className="max-lg:block">
        {alerts.map((alert) => (
          <TableRow
            key={alert.id}
            className="hover:bg-accent! has-[a:focus-visible]:bg-accent max-lg:flex max-lg:flex-wrap max-lg:items-center max-lg:gap-x-3 max-lg:gap-y-2 max-lg:px-4 max-lg:py-3 max-sm:font-stretch-90% *:py-1.5 max-lg:*:p-0"
          >
            <TableCell className="pl-5 max-lg:order-1"><SeverityLabel severity={alert.severity} /></TableCell>
            <TableCell className="leading-snug max-lg:order-4 max-lg:basis-full max-lg:whitespace-normal">
              <Link
                href={`/dashboard/alerts/${alert.id}`}
                className="block font-semibold font-stretch-100% outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset max-lg:text-base"
              >
                {vesselLabel(alert.vessel)}
              </Link>
              <span className="text-muted-foreground text-xs tabular-nums">
                MMSI {alert.vessel.mmsi}{alert.vessel.flag && `, ${alert.vessel.flag}`}
              </span>
            </TableCell>
            <TableCell className="whitespace-normal leading-snug max-lg:order-5">{RULE_LABELS[alert.ruleType] ?? alert.ruleType}</TableCell>
            <TableCell className="max-lg:order-6">
              {alert.wppZone ? <span className="text-jurisdiction tabular-nums">{alert.wppZone}</span> : <span className="text-muted-foreground">Tidak tercatat</span>}
            </TableCell>
            <TableCell className="max-lg:order-7"><AgencyTag code={alert.agencyCode} /></TableCell>
            <TableCell className="max-lg:order-3 max-lg:ml-auto"><StatusBadge status={alert.status} /></TableCell>
            <TableCell className="text-muted-foreground max-lg:order-2">
              <time dateTime={alert.createdAt} title={formatDateTime(alert.createdAt)}>{relativeTime(alert.createdAt)}</time>
            </TableCell>
            <TableCell className={alert.status === "new" ? "pr-5 text-right max-lg:order-8 max-lg:ml-auto" : "max-lg:hidden"}>
              {alert.status === "new" && <div className="relative z-10 inline-flex"><RowDispatch alert={alert} /></div>}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
