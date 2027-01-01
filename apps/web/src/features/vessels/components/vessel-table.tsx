import Link from "next/link"
import { FunnelX, Ship } from "lucide-react"
import { EmptyState, Pager, Panel } from "@/components/shared"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { vesselLabel } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { VesselRow } from "../vessel-types"

const PATH = "/dashboard/vessels"

/** Registry kapal, satu halaman cursor. Di layar sempit, kolom identitas pindah ke bawah nama. */
export function VesselTable({ vessels, nextCursor, query, paged }: { vessels: VesselRow[]; nextCursor: string | null; query: string; /** Bukan halaman pertama. */ paged: boolean }) {
  if (vessels.length === 0) {
    return (
      <Panel>
        {query ? (
          <EmptyState
            icon={Ship}
            title={`Tidak ada kapal untuk "${query}"`}
            description="Coba sebagian nama, MMSI, tipe kapal, atau kode bendera tiga huruf seperti IDN."
            action={<Button variant="outline" render={<Link href={PATH} />}><FunnelX aria-hidden="true" />Tampilkan semua kapal</Button>}
          />
        ) : (
          <EmptyState icon={Ship} title="Belum ada kapal" description="Kapal muncul di sini setelah posisi AIS pertamanya diterima." />
        )}
      </Panel>
    )
  }

  const href = (params: Record<string, string>) => `${PATH}?${new URLSearchParams(query ? { q: query, ...params } : params)}`
  return (
    <Panel flush>
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent!">
            <TableHead className="pl-4 md:pl-5">Kapal</TableHead>
            <TableHead className="max-md:hidden">MMSI</TableHead>
            <TableHead className="max-lg:hidden">IMO</TableHead>
            <TableHead className="max-md:hidden">Bendera</TableHead>
            <TableHead className="max-md:hidden">Tipe</TableHead>
            <TableHead className="max-md:hidden">Izin WPP</TableHead>
            <TableHead className="pr-4 text-right md:pr-5">Alerts</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="[&_td]:leading-snug">
          {vessels.map((vessel) => (
            <TableRow key={vessel.id} className="hover:bg-accent!">
              <TableCell className="w-full max-w-0 py-3 pl-4 md:w-[28%] md:pl-5">
                <Link
                  href={`${PATH}/${vessel.id}`}
                  className={cn(
                    "block truncate outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset",
                    vessel.alertCount > 0 && "font-semibold",
                  )}
                >
                  {vesselLabel(vessel)}
                </Link>
                <span className="mt-0.5 block whitespace-normal text-muted-foreground tabular-nums md:hidden">
                  {[vessel.name && `MMSI ${vessel.mmsi}`, vessel.flag, vessel.vesselType].filter(Boolean).join(", ")}
                  <span className="block">{vessel.licensedWpp ? <>Izin <span className="text-jurisdiction">{vessel.licensedWpp}</span></> : "Tanpa izin WPP"}</span>
                </span>
              </TableCell>
              <TableCell className="tabular-nums max-md:hidden">{vessel.mmsi}</TableCell>
              <TableCell className="tabular-nums max-lg:hidden"><Value>{vessel.imo}</Value></TableCell>
              <TableCell className="max-md:hidden"><Value>{vessel.flag}</Value></TableCell>
              <TableCell className="max-md:hidden"><Value>{vessel.vesselType}</Value></TableCell>
              <TableCell className="tabular-nums max-md:hidden">
                <Value>{vessel.licensedWpp && <span className="text-jurisdiction">{vessel.licensedWpp}</span>}</Value>
              </TableCell>
              <TableCell className="pr-4 text-right tabular-nums md:pr-5">
                {vessel.alertCount > 0 ? (
                  <span className="inline-flex h-6 items-center rounded-md border border-input px-2 font-semibold">{vessel.alertCount} alert</span>
                ) : (
                  <span className="text-muted-foreground">0</span>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Pager
        label="Halaman registry"
        summary={`${vessels.length} kapal di halaman ini`}
        firstHref={paged ? href({}) : null}
        nextHref={nextCursor && href({ cursor: nextCursor })}
      />
    </Panel>
  )
}

function Value({ children }: { children: React.ReactNode }) {
  return children || <span className="text-muted-foreground">Tidak ada</span>
}
