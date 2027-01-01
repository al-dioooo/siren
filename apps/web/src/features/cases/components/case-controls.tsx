"use client"

import { useState, type FormEvent } from "react"
import { ArrowRightLeft } from "lucide-react"
import { AGENCY_CODES, type AgencyCode, type CaseStatus } from "@siren/shared/constants"
import { HoldButton, holdDone, STATUS_ICONS, STATUS_LABELS } from "@/components/shared"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { changeCaseStatus, handoffCase } from "../actions/actions"
import { useCaseAction } from "../hooks/use-case-action"

const MIN_REASON = 3

const TRANSITION_LABELS: Record<CaseStatus, string> = {
  opened: "Buka kembali",
  in_progress: "Mulai penanganan",
  resolved: "Tandai selesai",
  closed: "Tahan untuk menutup case",
}

const GUIDANCE: Record<CaseStatus, string> = {
  opened: "Case ini belum ditangani.",
  in_progress: "Tandai selesai, atau tutup langsung tanpa melewati Resolved. Case yang ditutup tidak bisa dibuka lagi.",
  resolved: "Penanganan selesai. Case yang ditutup tidak bisa dibuka lagi.",
  closed: "Case sudah ditutup dan tidak bisa dibuka lagi. Catatan, lampiran, dan handoff masih bisa ditambahkan.",
}

/** Transisi yang sah menurut API dan handoff. Menutup case harus ditahan karena tidak bisa dibatalkan. */
export function CaseControls({
  caseId,
  status,
  agencyCode,
  allowedTransitions,
}: {
  caseId: string
  status: CaseStatus
  agencyCode: AgencyCode
  allowedTransitions: CaseStatus[]
}) {
  const [handoff, setHandoff] = useState(false)
  const [target, setTarget] = useState<CaseStatus | null>(null)
  const [closed, setClosed] = useState(false)
  const { pending, run } = useCaseAction()

  const transition = (to: CaseStatus) => {
    setTarget(to)
    run(() => changeCaseStatus(caseId, to), {
      success: `Status case sekarang ${STATUS_LABELS[to]}`,
      failure: "Status case belum berubah",
      onSuccess: async () => {
        if (to !== "closed") return
        setClosed(true)
        await holdDone()
      },
    })
  }

  if (handoff) return <HandoffForm caseId={caseId} agencyCode={agencyCode} onClose={() => setHandoff(false)} />

  return (
    <div className="space-y-3">
      <p>{GUIDANCE[status]}</p>
      <div className="flex flex-wrap items-center gap-2">
        {allowedTransitions.map((to) => {
          const Icon = STATUS_ICONS[to]
          const busy = pending && target === to
          return to === "closed" ? (
            <HoldButton
              key={to}
              icon={Icon}
              // Selama masih ada jalan lain, menutup bukan aksi utama.
              variant={allowedTransitions.length > 1 ? "outline" : "default"}
              loading={busy}
              done={closed}
              disabled={pending}
              onConfirm={() => transition(to)}
            >
              {TRANSITION_LABELS[to]}
            </HoldButton>
          ) : (
            <Button key={to} loading={busy} disabled={pending} onClick={() => transition(to)}>
              <Icon aria-hidden="true" />
              {TRANSITION_LABELS[to]}
            </Button>
          )
        })}
        <Button variant="ghost" disabled={pending} onClick={() => setHandoff(true)}>
          <ArrowRightLeft aria-hidden="true" />
          Handoff ke agency lain
        </Button>
      </div>
    </div>
  )
}

function HandoffForm({ caseId, agencyCode, onClose }: { caseId: string; agencyCode: AgencyCode; onClose: () => void }) {
  const [toAgency, setToAgency] = useState<AgencyCode | null>(null)
  const [reason, setReason] = useState("")
  const { pending, run } = useCaseAction()
  const agencies = AGENCY_CODES.filter((code) => code !== agencyCode).map((value) => ({ value, label: value.replace("_", " ") }))
  const text = reason.trim()

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!toAgency) return
    run(() => handoffCase(caseId, toAgency, text), {
      success: `Case dialihkan ke ${toAgency.replace("_", " ")}`,
      failure: "Case belum dialihkan",
      onSuccess: onClose,
    })
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <Select items={agencies} value={toAgency} onValueChange={(value) => setToAgency(value as AgencyCode)}>
        <SelectTrigger autoFocus aria-label="Agency tujuan">
          <SelectValue placeholder="Pilih agency tujuan" />
        </SelectTrigger>
        <SelectPopup>
          {agencies.map(({ value, label }) => (
            <SelectItem key={value} value={value}>{label}</SelectItem>
          ))}
        </SelectPopup>
      </Select>
      <Field>
        <FieldLabel>Alasan handoff</FieldLabel>
        <Textarea rows={2} value={reason} onChange={(e) => setReason(e.target.value)} placeholder={`Minimal ${MIN_REASON} karakter, tercatat di timeline dan audit`} />
      </Field>
      <div className="flex gap-2">
        <Button type="submit" loading={pending} disabled={!toAgency || text.length < MIN_REASON}><ArrowRightLeft aria-hidden="true" />Alihkan case</Button>
        <Button variant="ghost" disabled={pending} onClick={onClose}>Batal</Button>
      </div>
    </form>
  )
}
