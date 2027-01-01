import Link from "next/link"
import { ArrowUpRight, SearchX } from "lucide-react"
import { EmptyState, Page, Panel } from "@/components/shared"
import { Button } from "@/components/ui/button"

export default function AlertNotFound() {
  return (
    <Page title="Alert tidak ditemukan" back={{ href: "/dashboard/alerts", label: "Alerts" }}>
      <Panel flush>
        <EmptyState
          icon={SearchX}
          title="Tautan ini tidak mengarah ke alert mana pun"
          description="Alert mungkin sudah dihapus atau tautannya keliru."
          action={<Button render={<Link href="/dashboard/alerts" />}><ArrowUpRight aria-hidden="true" />Buka semua alert</Button>}
        />
      </Panel>
    </Page>
  )
}
