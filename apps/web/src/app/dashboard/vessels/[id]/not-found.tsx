import Link from "next/link"
import { Search, SearchX } from "lucide-react"
import { EmptyState, Page, Panel } from "@/components/shared"
import { Button } from "@/components/ui/button"

export default function VesselNotFound() {
  return (
    <Page back={{ href: "/dashboard/vessels", label: "Vessels" }} title="Kapal tidak ditemukan">
      <Panel>
        <EmptyState
          icon={SearchX}
          title="Tautan ini tidak mengarah ke kapal mana pun"
          description="Kapal belum terdaftar atau tautannya keliru. Cari lagi dengan nama atau MMSI."
          action={<Button render={<Link href="/dashboard/vessels" />}><Search aria-hidden="true" />Cari kapal</Button>}
        />
      </Panel>
    </Page>
  )
}
