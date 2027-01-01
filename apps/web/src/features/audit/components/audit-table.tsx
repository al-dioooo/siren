import Link from "next/link"
import { Pager, Panel } from "@/components/shared"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatDateTime } from "@/lib/relative-time"
import { ACTION_LABELS, type AuditEntry } from "../audit-log"
import { AuditMeta } from "./audit-meta"

const TARGET_LABELS: Record<string, string> = {
  alert: "Alert",
  case: "Case",
  vessel: "Kapal",
  user: "Akun",
  engine: "Engine",
  seed: "Data demo",
}

/** Target yang punya halaman sendiri; sisanya hanya ditampilkan. */
const TARGET_ROUTES: Record<string, string> = {
  alert: "/dashboard/alerts",
  case: "/dashboard/cases",
  vessel: "/dashboard/vessels",
}

/** Di ponsel tiap baris menjadi tumpukan: aksi dan pelaku dulu, lalu target, rincian, waktu. */
const CELL = "whitespace-normal py-3 align-top leading-snug max-md:block max-md:px-5 max-md:py-0 md:first:pl-5 md:last:pr-5"

export function AuditTable({
  entries,
  nextHref,
  firstHref,
}: {
  entries: AuditEntry[]
  nextHref: string | null
  /** Null bila sudah di halaman pertama. */
  firstHref: string | null
}) {
  return (
    <Panel flush>
      <Table className="max-md:block">
        <TableHeader className="max-md:sr-only">
          <TableRow className="hover:bg-transparent!">
            <TableHead className="pl-5">Waktu</TableHead>
            <TableHead>Pelaku</TableHead>
            <TableHead>Aksi</TableHead>
            <TableHead>Target</TableHead>
            <TableHead className="pr-5">Rincian</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="max-md:block">
          {entries.map((entry) => {
            const route = TARGET_ROUTES[entry.targetType]
            return (
              <TableRow key={entry.id} className={route ? "hover:bg-accent! max-md:flex max-md:flex-col max-md:gap-1 max-md:py-3.5" : "hover:bg-transparent! max-md:flex max-md:flex-col max-md:gap-1 max-md:py-3.5"}>
                <TableCell className={`${CELL} text-muted-foreground tabular-nums max-md:order-last md:w-52`}>{formatDateTime(entry.createdAt)}</TableCell>
                <TableCell className={`${CELL} max-md:order-2 md:w-56`}>
                  {entry.actorName ?? "Sistem"}
                  {entry.actorEmail && <span className="wrap-anywhere block text-muted-foreground text-xs">{entry.actorEmail}</span>}
                </TableCell>
                <TableCell className={`${CELL} font-semibold max-md:order-1 md:w-56`}>{ACTION_LABELS[entry.action] ?? entry.action}</TableCell>
                <TableCell className={`${CELL} max-md:order-3 md:w-52`}>
                  <span className="flex min-w-0 gap-1.5 md:max-w-48">
                    <span className="shrink-0">{TARGET_LABELS[entry.targetType] ?? entry.targetType}</span>
                    {route ? (
                      <Link
                        href={`${route}/${encodeURIComponent(entry.targetId)}`}
                        title={entry.targetId}
                        className="truncate text-muted-foreground outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset"
                      >
                        {entry.targetId}
                      </Link>
                    ) : (
                      <span title={entry.targetId} className="truncate text-muted-foreground">{entry.targetId}</span>
                    )}
                  </span>
                </TableCell>
                <TableCell className={`${CELL} max-md:order-4`}>
                  <AuditMeta meta={entry.metaJson} />
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
      <Pager label="Halaman audit" summary={`${entries.length} entri di halaman ini`} firstHref={firstHref} nextHref={nextHref} />
    </Panel>
  )
}
