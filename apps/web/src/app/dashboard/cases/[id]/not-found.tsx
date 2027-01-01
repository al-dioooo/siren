import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { Page, Panel } from "@/components/shared"
import { Button } from "@/components/ui/button"

export default function CaseNotFound() {
  return (
    <Page title="Case tidak ditemukan">
      <Panel>
        <p className="mb-4 max-w-prose">Case mungkin sudah dihapus atau tautannya keliru. Cari case lewat kodenya di daftar.</p>
        <Button render={<Link href="/dashboard/cases" />}><ArrowUpRight aria-hidden="true" />Buka daftar case</Button>
      </Panel>
    </Page>
  )
}
