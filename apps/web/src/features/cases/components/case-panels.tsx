import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, FileText, ImageIcon } from "lucide-react"
import { RULE_LABELS } from "@siren/shared/constants"
import { LocationMap } from "@/components/map/location-map"
import { Facts, Panel, SeverityLabel, StatusBadge } from "@/components/shared"
import { Button } from "@/components/ui/button"
import { formatPosition } from "@/lib/format"
import { formatDateTime } from "@/lib/relative-time"
import type { CaseAttachment, CaseDetail } from "../case-types"
import { AttachmentUpload } from "./attachment-upload"

const size = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 })

export function CaseAlertPanel({ alert }: { alert: CaseDetail["alert"] }) {
  return (
    <Panel
      flush
      title="Alert asal"
      actions={<Button variant="outline" size="sm" render={<Link href={`/dashboard/alerts/${alert.id}`} />}><ArrowUpRight aria-hidden="true" />Buka alert</Button>}
    >
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_24rem]">
        <LocationMap lat={alert.lat} lng={alert.lng} severity={alert.severity} className="h-52 rounded-none lg:h-72" />
        <Facts
          className="content-start px-5 pt-1 pb-4 *:last:border-b-0"
          items={[
            ["Pelanggaran", RULE_LABELS[alert.ruleType]],
            ["Severity", <SeverityLabel key="severity" severity={alert.severity} />],
            ["Status alert", <StatusBadge key="status" status={alert.status} />],
            ["Posisi", formatPosition(alert.lat, alert.lng)],
            ["Terdeteksi", formatDateTime(alert.createdAt)],
          ]}
        />
      </div>
    </Panel>
  )
}

export function CaseVesselPanel({ vessel }: { vessel: CaseDetail["vessel"] }) {
  return (
    <Panel
      title="Kapal"
      actions={<Button variant="outline" size="sm" render={<Link href={`/dashboard/vessels/${vessel.id}`} />}><ArrowUpRight aria-hidden="true" />Buka profil kapal</Button>}
    >
      <Facts
        className="-mb-2 *:last:border-b-0"
        items={[
          ["Nama", vessel.name],
          ["MMSI", vessel.mmsi],
          ["Bendera", vessel.flag],
          ["Tipe", vessel.vesselType],
        ]}
      />
    </Panel>
  )
}

export function CaseAttachmentsPanel({ caseId, attachments }: { caseId: string; attachments: CaseAttachment[] }) {
  return (
    <Panel title="Lampiran">
      {attachments.length > 0 && (
        <ul className="mb-4 space-y-3">
          {attachments.map((a) => (
            <AttachmentItem key={a.id} attachment={a} />
          ))}
        </ul>
      )}
      <AttachmentUpload caseId={caseId} />
    </Panel>
  )
}

function AttachmentItem({ attachment: a }: { attachment: CaseAttachment }) {
  const isImage = a.mimeType.startsWith("image/")
  const Icon = isImage ? ImageIcon : FileText
  return (
    <li className="flex items-center gap-3">
      {a.url && isImage ? (
        <Image src={a.url} alt="" width={40} height={40} className="size-10 shrink-0 rounded-md object-cover" />
      ) : (
        <span className="grid size-10 shrink-0 place-items-center rounded-md bg-muted">
          <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
        </span>
      )}
      <div className="min-w-0">
        {a.url ? (
          <a href={a.url} target="_blank" rel="noreferrer" className="block truncate font-medium underline underline-offset-4">{a.fileName}</a>
        ) : (
          <p className="truncate font-medium">{a.fileName}</p>
        )}
        <p className="text-muted-foreground text-xs tabular-nums">
          {a.sizeBytes < 1024 * 1024 ? `${Math.ceil(a.sizeBytes / 1024)} KB` : `${size.format(a.sizeBytes / 1024 / 1024)} MB`}, dari {a.uploaderName}
          {!a.url && <span className="block">Tautan belum tersedia, muat ulang halaman.</span>}
        </p>
      </div>
    </li>
  )
}
