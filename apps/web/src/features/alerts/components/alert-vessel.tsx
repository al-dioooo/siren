import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { Facts, Panel } from "@/components/shared"
import { Button } from "@/components/ui/button"
import type { AlertDetail } from "../alert-types"

export function AlertVessel({ vessel }: { vessel: AlertDetail["vessel"] }) {
  return (
    <Panel
      title="Identitas kapal"
      actions={
        <Button variant="ghost" size="sm" className="-mr-2" render={<Link href={`/dashboard/vessels/${vessel.id}`} />}>
          <ArrowUpRight aria-hidden="true" />
          Buka profil
        </Button>
      }
    >
      <Facts
        items={[
          ["Nama", vessel.name],
          ["MMSI", vessel.mmsi],
          ["IMO", vessel.imo],
          ["Bendera", vessel.flag],
          ["Tipe", vessel.vesselType],
        ]}
      />
    </Panel>
  )
}
