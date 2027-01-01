import { notFound } from "next/navigation"
import { Bell } from "lucide-react"
import { ALERT_STATUSES, CASE_STATUSES, SEVERITIES } from "@siren/shared/constants"
import { AgencyTag, EmptyState, Facts, Page, Panel, SeverityLabel, StatusBadge, Timeline } from "@/components/shared"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const SWATCHES = [
  ["background", "bg-background"],
  ["card", "bg-card"],
  ["popover", "bg-popover"],
  ["accent", "bg-accent"],
  ["secondary", "bg-secondary"],
  ["muted", "bg-muted"],
  ["primary", "bg-primary"],
  ["primary-ink", "bg-primary-ink"],
  ["detection", "bg-detection"],
  ["jurisdiction", "bg-jurisdiction"],
  ["severity-critical", "bg-severity-critical"],
  ["severity-high", "bg-severity-high"],
  ["severity-medium", "bg-severity-medium"],
  ["severity-low", "bg-severity-low"],
  ["success", "bg-success"],
] as const

const BUTTON_VARIANTS = ["default", "outline", "secondary", "ghost", "destructive", "destructive-outline"] as const

/** Galeri komponen, hanya di mode development. */
export default function ComponentsGallery() {
  if (process.env.NODE_ENV === "production") notFound()

  return (
    <Page title="Komponen SIREN" description="Token dan komponen bersama yang dipakai semua halaman.">
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Warna" className="lg:col-span-2">
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {SWATCHES.map(([name, className]) => (
              <li key={name}>
                <div className={`${className} h-12 rounded-lg border`} />
                <p className="mt-1.5 text-muted-foreground text-xs">{name}</p>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Severity dan status">
          <div className="flex flex-wrap gap-4">{SEVERITIES.map((s) => <SeverityLabel key={s} severity={s} />)}</div>
          <div className="mt-4 flex flex-wrap gap-2">{[...new Set([...ALERT_STATUSES, ...CASE_STATUSES])].map((s) => <StatusBadge key={s} status={s} />)}</div>
        </Panel>
        <Panel title="Kontrol">
          <div className="flex flex-wrap gap-2">{BUTTON_VARIANTS.map((v) => <Button key={v} variant={v}>{v}</Button>)}<Button loading>loading</Button></div>
          <Input className="mt-4" aria-label="Contoh isian" placeholder="Contoh isian" />
        </Panel>
        <Panel title="Fakta">
          <Facts items={[["MMSI", "990000021"], ["Bendera", "IDN"], ["IMO", null], ["Agency", <AgencyTag key="agency" code="PSDKP" />]]} />
        </Panel>
        <Panel title="Kronologi">
          <Timeline
            compact
            items={[
              { id: "a", time: "08.20", label: "Sinyal AIS terakhir" },
              { id: "b", time: "14.32", label: "Alert dibuat" },
              { id: "c", time: "Kini", label: "Belum ada tindakan", pending: true },
            ]}
          />
        </Panel>
        <Panel title="Keadaan kosong" className="lg:col-span-2">
          <EmptyState icon={Bell} title="Tidak ada alert" description="Ubah filter atau perluas rentang waktu." action={<Button variant="outline">Hapus filter</Button>} />
        </Panel>
      </div>
    </Page>
  )
}
