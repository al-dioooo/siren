import { ArrowLeft, TerminalSquare } from "lucide-react"
import Link from "next/link"
import { Suspense } from "react"
import { EmptyState, Page, Panel } from "@/components/shared"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ConsolePanels } from "@/features/console/components/console-panels"
import type { TestVessel } from "@/features/console/types"
import { apiFetch } from "@/server/api"
import { getSessionOrRedirect, isAdmin } from "@/server/session"

export const metadata = { title: "Console, SIREN" }

/** Alat uji admin: kapal, alert, engine, dan data demo. */
export default function ConsolePage() {
  return (
    <Page title="Console" description="Uji kapal, alert engine, dan feed realtime dengan data buatan.">
      <Suspense fallback={<ConsoleSkeleton />}>
        <ConsoleContent />
      </Suspense>
    </Page>
  )
}

async function ConsoleContent() {
  if (!isAdmin(await getSessionOrRedirect())) {
    return (
      <Panel flush>
        <EmptyState
          icon={TerminalSquare}
          title="Console hanya untuk admin"
          description="Akun Anda tidak memiliki peran admin. Hubungi admin SIREN bila Anda perlu menjalankan pengujian."
          action={<Button variant="outline" render={<Link href="/dashboard" />}><ArrowLeft aria-hidden="true" />Kembali ke Command</Button>}
        />
      </Panel>
    )
  }
  const res = await apiFetch("/api/v1/console/vessels")
  const data: { vessels: TestVessel[] } | null = res.ok ? await res.json() : null
  return <ConsolePanels initialVessels={data && data.vessels} />
}

function ConsoleSkeleton() {
  return (
    <div role="status" aria-label="Memuat console" className="grid gap-4 lg:grid-cols-2">
      <Skeleton className="h-160 w-full rounded-2xl lg:row-span-2" />
      <Skeleton className="h-76 w-full rounded-2xl" />
      <Skeleton className="h-80 w-full rounded-2xl" />
    </div>
  )
}
