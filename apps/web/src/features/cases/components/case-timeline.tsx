import type { ReactNode } from "react"
import { STATUS_LABELS, Timeline, type TimelineItem } from "@/components/shared"
import { formatDateTime } from "@/lib/relative-time"
import type { CaseAttachment, CaseDetail, CaseUpdate } from "../case-types"

/** API menulis handoff sebagai "PSDKP → BAKAMLA: alasan". */
const HANDOFF_BODY = /^(\w+) → (\w+): ([\s\S]*)$/

/** Riwayat case sebagai kalimat, terlama di atas. */
export function CaseTimeline({ kasus }: { kasus: CaseDetail }) {
  // Nama file boleh sama; tiap entri mengambil lampiran berikutnya dengan nama itu.
  const remaining = [...kasus.attachments]
  const items: TimelineItem[] = [
    { id: "opened", time: formatDateTime(kasus.createdAt), label: <Entry author={kasus.openedBy.name}>membuka case</Entry> },
  ]
  for (const update of kasus.updates) {
    let attachment: CaseAttachment | undefined
    if (update.kind === "attachment") {
      const index = remaining.findIndex((a) => a.fileName === update.body)
      if (index >= 0) [attachment] = remaining.splice(index, 1)
    }
    items.push({ id: update.id, time: formatDateTime(update.createdAt), label: <UpdateLabel update={update} attachment={attachment} /> })
  }
  return <Timeline items={items} />
}

function UpdateLabel({ update, attachment }: { update: CaseUpdate; attachment?: CaseAttachment }) {
  const { kind, body, fromStatus, toStatus, authorName } = update
  if (kind === "status_change" && toStatus) {
    return (
      <Entry author={authorName} body={body}>
        mengubah status {fromStatus && <>dari {STATUS_LABELS[fromStatus]} </>}ke <span className="font-semibold text-foreground">{STATUS_LABELS[toStatus]}</span>
      </Entry>
    )
  }
  if (kind === "handoff") {
    const [, from, to, reason] = body?.match(HANDOFF_BODY) ?? []
    if (!from || !to) return <Entry author={authorName} body={body}>mengalihkan case</Entry>
    return (
      <Entry author={authorName} body={reason}>
        mengalihkan case dari {from.replace("_", " ")} ke <span className="font-semibold text-foreground">{to.replace("_", " ")}</span>
      </Entry>
    )
  }
  if (kind === "attachment") {
    return (
      <Entry author={authorName}>
        mengunggah{" "}
        {attachment?.url ? (
          <a href={attachment.url} target="_blank" rel="noreferrer" className="break-all font-semibold text-foreground underline underline-offset-4">{body}</a>
        ) : (
          <span className="break-all font-semibold text-foreground">{body}</span>
        )}
      </Entry>
    )
  }
  return <Entry author={authorName} body={body}>menulis catatan</Entry>
}

/** Pelaku dan tindakannya di satu baris, isi yang ditulis orang di bawahnya. */
function Entry({ author, body, children }: { author: string; body?: string | null; children: ReactNode }) {
  return (
    <>
      <p className="text-muted-foreground">
        <span className="font-semibold text-foreground">{author}</span> {children}
      </p>
      {body && <p className="my-1 max-w-prose whitespace-pre-line break-words text-[0.9375rem] leading-snug">{body}</p>}
    </>
  )
}
