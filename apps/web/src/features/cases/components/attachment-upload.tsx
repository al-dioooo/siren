"use client"

import { useRouter } from "next/navigation"
import { useRef, useState, type DragEvent } from "react"
import { Upload } from "lucide-react"
import { ATTACHMENT_MAX_BYTES, ATTACHMENT_MIME_WHITELIST } from "@siren/shared/constants"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { CaseActionResult } from "../actions/actions"
import { useCaseAction } from "../hooks/use-case-action"

const MAX_MB = ATTACHMENT_MAX_BYTES / 1024 / 1024

/** Langsung ke API lewat rewrite: body Server Action dibatasi 1MB, lampiran boleh 5MB. */
async function postAttachment(caseId: string, file: File): Promise<CaseActionResult> {
  const body = new FormData()
  body.set("file", file)
  const res = await fetch(`/api/v1/cases/${encodeURIComponent(caseId)}/attachments`, { method: "POST", body })
  if (res.ok) return { ok: true }
  const data = (await res.json().catch(() => ({}))) as { error?: string }
  return { ok: false, error: data.error ?? `HTTP ${res.status}` }
}

/** Pilih atau seret satu file. File yang ditolak dijelaskan di tempat, tanpa dikirim. */
export function AttachmentUpload({ caseId }: { caseId: string }) {
  const router = useRouter()
  const input = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [rejection, setRejection] = useState<string | null>(null)
  const { pending, run } = useCaseAction()

  const submit = (files: FileList) => {
    const file = files[0]
    if (!file || pending) return
    if (files.length > 1) return setRejection("Unggah satu file setiap kali.")
    if (!(ATTACHMENT_MIME_WHITELIST as readonly string[]).includes(file.type)) return setRejection(`${file.name} bukan JPG, PNG, atau PDF.`)
    if (file.size > ATTACHMENT_MAX_BYTES) return setRejection(`${file.name} lebih besar dari ${MAX_MB} MB. Perkecil dulu, lalu unggah lagi.`)
    setRejection(null)
    run(() => postAttachment(caseId, file), { success: `${file.name} terunggah`, failure: `${file.name} belum terunggah`, onSuccess: () => router.refresh() })
  }

  const drop = (event: DragEvent) => {
    event.preventDefault()
    setDragging(false)
    submit(event.dataTransfer.files)
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault()
        setDragging(true)
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false)
      }}
      onDrop={drop}
      className={cn("rounded-lg border border-input border-dashed p-4 transition-colors duration-150", dragging && "border-primary-ink bg-accent")}
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <Button variant="outline" loading={pending} aria-describedby="attachment-rules" onClick={() => input.current?.click()}>
          <Upload aria-hidden="true" />
          Pilih file
        </Button>
        <span className="text-muted-foreground max-sm:hidden">{dragging ? "Lepas untuk mengunggah" : "atau seret ke sini"}</span>
      </div>
      <p id="attachment-rules" className="mt-2 text-muted-foreground text-xs">JPG, PNG, atau PDF, paling besar {MAX_MB} MB.</p>
      {rejection && <p role="alert" className="mt-2 break-words text-destructive-foreground">{rejection}</p>}
      <input
        ref={input}
        type="file"
        accept={ATTACHMENT_MIME_WHITELIST.join(",")}
        aria-label="File lampiran"
        className="hidden"
        onChange={(e) => {
          if (e.target.files) submit(e.target.files)
          // Dikosongkan supaya file yang sama bisa dipilih lagi setelah gagal.
          e.target.value = ""
        }}
      />
    </div>
  )
}
