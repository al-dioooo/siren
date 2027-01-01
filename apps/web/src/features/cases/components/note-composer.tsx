"use client"

import { useState, type FormEvent } from "react"
import { Save } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { addCaseNote } from "../actions/actions"
import { useCaseAction } from "../hooks/use-case-action"

const MAX_NOTE = 2000
const count = new Intl.NumberFormat("id-ID")

export function NoteComposer({ caseId }: { caseId: string }) {
  const [note, setNote] = useState("")
  const { pending, run } = useCaseAction()
  const body = note.trim()

  const submit = (event: FormEvent) => {
    event.preventDefault()
    run(() => addCaseNote(caseId, body), {
      success: "Catatan ditambahkan",
      failure: "Catatan belum tersimpan",
      onSuccess: () => setNote(""),
    })
  }

  return (
    <form onSubmit={submit} className="space-y-2.5">
      <Textarea
        aria-label="Catatan"
        rows={4}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        maxLength={MAX_NOTE}
        readOnly={pending}
        placeholder="Perkembangan di lapangan, temuan, atau instruksi"
      />
      <div className="flex items-center justify-between gap-3">
        <Button type="submit" variant="secondary" loading={pending} disabled={!body}><Save aria-hidden="true" />Simpan catatan</Button>
        {note && <span className="text-muted-foreground text-xs tabular-nums">{count.format(note.length)} dari {count.format(MAX_NOTE)}</span>}
      </div>
    </form>
  )
}
