import Link from "next/link"
import { RULE_LABELS } from "@siren/shared/constants"
import { AgencyTag, Panel, SeverityLabel, StatusBadge } from "@/components/shared"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { vesselLabel } from "@/lib/format"
import { formatDateTime, relativeTime } from "@/lib/relative-time"
import type { CaseSummary } from "../case-types"

export interface CaseGroup {
  title: string
  cases: CaseSummary[]
}

/** Satu tabel, dikelompokkan. Di bawah md kolom kedua dan seterusnya ditumpuk ke kolom pertama. */
export function CaseTable({ groups }: { groups: CaseGroup[] }) {
  return (
    <Panel flush>
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent!">
            <TableHead className="pl-5">Case</TableHead>
            <TableHead className="max-md:hidden">Kapal</TableHead>
            <TableHead className="max-md:hidden">Pelanggaran</TableHead>
            <TableHead className="max-md:hidden">Agency</TableHead>
            <TableHead className="max-md:pr-5 max-md:text-right">Status</TableHead>
            <TableHead className="pr-5 max-md:hidden">Dibuka</TableHead>
          </TableRow>
        </TableHeader>
        {groups.map(({ title, cases }) => (
          <TableBody key={title}>
            <TableRow className="bg-muted hover:bg-muted!">
              <TableHead colSpan={6} scope="rowgroup" className="px-5 font-semibold text-foreground">
                {title} <span className="ml-1 font-normal text-muted-foreground tabular-nums">{cases.length} case</span>
              </TableHead>
            </TableRow>
            {cases.map((item) => (
              <CaseTableRow key={item.id} item={item} />
            ))}
          </TableBody>
        ))}
      </Table>
    </Panel>
  )
}

function CaseTableRow({ item }: { item: CaseSummary }) {
  const opened = (
    <time dateTime={item.createdAt} title={formatDateTime(item.createdAt)}>
      {relativeTime(item.createdAt)}
    </time>
  )
  return (
    <TableRow className="hover:bg-accent!">
      <TableCell className="py-3 pl-5 leading-normal max-md:w-full max-md:whitespace-normal">
        <Link
          href={`/dashboard/cases/${item.id}`}
          className="font-semibold tabular-nums outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset"
        >
          {item.caseCode}
        </Link>
        <div className="space-y-0.5 md:hidden">
          <p>{vesselLabel(item.vessel)}</p>
          <p className="text-muted-foreground">{RULE_LABELS[item.alert.ruleType]}</p>
          <SeverityLabel severity={item.alert.severity} />
        </div>
      </TableCell>
      <TableCell className="leading-normal max-md:hidden">
        <p className="font-medium">{vesselLabel(item.vessel)}</p>
        {item.vessel.name && <p className="text-muted-foreground text-xs tabular-nums">MMSI {item.vessel.mmsi}</p>}
      </TableCell>
      <TableCell className="leading-normal max-md:hidden">
        <p>{RULE_LABELS[item.alert.ruleType]}</p>
        <SeverityLabel severity={item.alert.severity} className="text-xs" />
      </TableCell>
      <TableCell className="max-md:hidden">
        <AgencyTag code={item.agencyCode} />
      </TableCell>
      <TableCell className="max-md:pr-5 max-md:text-right max-md:align-top">
        <StatusBadge status={item.status} />
        <div className="mt-2 space-y-1.5 leading-normal md:hidden">
          <AgencyTag code={item.agencyCode} />
          <p className="text-muted-foreground text-xs">{opened}</p>
        </div>
      </TableCell>
      <TableCell className="pr-5 text-muted-foreground tabular-nums max-md:hidden">{opened}</TableCell>
    </TableRow>
  )
}
