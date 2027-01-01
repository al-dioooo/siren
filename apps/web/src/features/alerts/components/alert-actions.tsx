"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState, useTransition, type FormEvent, type ReactNode } from "react"
import { ArrowRightLeft, ArrowUpRight, CircleSlash, MoreHorizontal, Send, ShieldCheck } from "lucide-react"
import { AGENCY_CODES, type AgencyCode, type AlertStatus } from "@siren/shared/constants"
import { HoldButton, holdDone } from "@/components/shared"
import { Button } from "@/components/ui/button"
import { Menu, MenuItem, MenuPopup, MenuTrigger } from "@/components/ui/menu"
import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { toastManager } from "@/components/ui/toast"
import { vesselLabel } from "@/lib/format"
import { emitAlertDispatched } from "@/lib/realtime-events"
import { dispatchAlert, escalateAlert, markFalsePositive, type ActionResult } from "../actions/actions"
import type { AlertViewer } from "../alert-types"
import { orUnreachable } from "../unreachable"

const MIN_REASON = 3

/**
 * Dispatch, eskalasi, dan false positive untuk satu alert. Dispatch ditahan;
 * dua lainnya meminta alasan di tempat karena tercatat di audit.
 * Render dengan key={alert.id} supaya formulir kosong saat ganti alert.
 */
export function AlertActions({
  alert,
  viewer,
  caseLink,
  next,
  detailLink,
}: {
  alert: { id: string; status: AlertStatus; agencyCode: AgencyCode | null; vessel: { name: string | null; mmsi: string } }
  viewer: AlertViewer
  /** Case yang sudah ada untuk alert ini. */
  caseLink?: { id: string; caseCode: string } | null
  /** Langkah setelah alert ini selesai, mis. tombol ke alert baru berikutnya. */
  next?: ReactNode
  detailLink?: boolean
}) {
  const [form, setForm] = useState<"escalate" | "false_positive" | null>(null)
  const [reason, setReason] = useState("")
  const [toAgency, setToAgency] = useState<AgencyCode | null>(null)
  const [dispatched, setDispatched] = useState(false)
  const [pending, startTransition] = useTransition()
  const router = useRouter()

  const foreign = !viewer.isAdmin && alert.agencyCode !== null && alert.agencyCode !== viewer.agencyCode
  const canMutate = !foreign && (alert.status === "new" || alert.status === "dispatched")
  const agencies = AGENCY_CODES.filter((code) => code !== alert.agencyCode).map((code) => ({ value: code, label: code.replace("_", " ") }))

  // Hasilnya toast, bukan teks di kartu: setelah eskalasi alert bisa hilang dari daftar dan kartunya ikut berganti.
  const run = (action: () => Promise<ActionResult>, failure: string, success: (result: ActionResult) => string, onSuccess?: () => Promise<void>) =>
    startTransition(async () => {
      const result = await orUnreachable(action())
      if (!result.ok) {
        toastManager.add({ type: "error", title: failure, description: result.error })
        // Penolakan biasanya berarti alert sudah berubah di tempat lain.
        if (result.code !== "unreachable") router.refresh()
        return
      }
      toastManager.add({
        type: "success",
        title: success(result),
        description: vesselLabel(alert.vessel),
        ...(result.caseId && { actionProps: { children: <><ArrowUpRight aria-hidden="true" />Buka case</>, onClick: () => router.push(`/dashboard/cases/${result.caseId}`) } }),
      })
      await onSuccess?.()
      setForm(null)
    })

  const dispatch = () =>
    run(
      () => dispatchAlert(alert.id, foreign),
      "Dispatch gagal",
      (result) => (result.caseCode ? `${result.caseCode} dibuka` : "Case dibuka"),
      // Data baru ikut tertahan di transisi ini, jadi centangnya terbaca sebelum kartu berganti.
      async () => {
        setDispatched(true)
        emitAlertDispatched(alert.id)
        await holdDone()
      },
    )

  const submitReason = (event: FormEvent) => {
    event.preventDefault()
    const text = reason.trim()
    if (form === "false_positive") run(() => markFalsePositive(alert.id, text), "Alert belum ditandai", () => "Ditandai false positive")
    else if (toAgency) run(() => escalateAlert(alert.id, toAgency, text), "Alert belum dieskalasi", () => `Dieskalasi ke ${toAgency.replace("_", " ")}`)
  }

  if (form) {
    const escalate = form === "escalate"
    return (
      <form onSubmit={submitReason} className="space-y-3">
        {escalate && (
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
        )}
        <label className="block space-y-1.5">
          <span className="font-semibold">{escalate ? "Alasan eskalasi" : "Alasan false positive"}</span>
          <Textarea autoFocus={!escalate} rows={2} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Wajib diisi, tercatat di audit" />
        </label>
        <div className="flex gap-2">
          <Button type="submit" loading={pending} disabled={reason.trim().length < MIN_REASON || (escalate && !toAgency)}>
            {escalate ? <ArrowRightLeft aria-hidden="true" /> : <CircleSlash aria-hidden="true" />}
            {escalate ? "Eskalasi" : "Tandai false positive"}
          </Button>
          <Button variant="ghost" disabled={pending} onClick={() => setForm(null)}>Batal</Button>
        </div>
      </form>
    )
  }

  return (
    <div className="space-y-2.5">
      {foreign && alert.status === "new" && (
        <p className="text-muted-foreground">
          Alert ini milik {alert.agencyCode?.replace("_", " ")}. Dispatch memindahkan penanganannya ke agency Anda.
        </p>
      )}
      {/* Sedikit dirapatkan supaya dispatch, detail, dan menu muat sebaris di kartu Command dan di ponsel. */}
      <div className="flex flex-wrap items-center gap-2 font-stretch-90% max-sm:*:text-sm">
        {alert.status === "new" ? (
          <HoldButton icon={foreign ? ShieldCheck : Send} loading={pending} done={dispatched} onConfirm={dispatch}>
            {foreign ? "Tahan untuk ambil alih" : "Tahan untuk dispatch"}
          </HoldButton>
        ) : (
          next
        )}
        {caseLink && (
          <Button variant="outline" className="tabular-nums" render={<Link href={`/dashboard/cases/${caseLink.id}`} />}>
            <ArrowUpRight aria-hidden="true" />
            Buka {caseLink.caseCode}
          </Button>
        )}
        {detailLink && (
          <Button variant="outline" render={<Link href={`/dashboard/alerts/${alert.id}`} />}>
            <ArrowUpRight aria-hidden="true" />
            Buka detail
          </Button>
        )}
        {canMutate && (
          <Menu>
            <MenuTrigger render={<Button variant="ghost" size="icon" aria-label="Aksi lain" />}>
              <MoreHorizontal aria-hidden="true" />
            </MenuTrigger>
            <MenuPopup align="end">
              <MenuItem onClick={() => setForm("escalate")}>
                <ArrowRightLeft aria-hidden="true" />
                Eskalasi ke agency lain
              </MenuItem>
              <MenuItem onClick={() => setForm("false_positive")}>
                <CircleSlash aria-hidden="true" />
                Tandai false positive
              </MenuItem>
            </MenuPopup>
          </Menu>
        )}
      </div>
    </div>
  )
}
