"use client"

import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import { ArrowUpRight, Send, ShieldCheck } from "lucide-react"
import { HoldButton, holdDone } from "@/components/shared"
import { Button } from "@/components/ui/button"
import { Dialog, DialogDescription, DialogFooter, DialogHeader, DialogPopup, DialogTitle } from "@/components/ui/dialog"
import { toastManager } from "@/components/ui/toast"
import { vesselLabel } from "@/lib/format"
import { dispatchAlert } from "../actions/actions"
import type { AlertSummary } from "../alert-types"
import { orUnreachable } from "../unreachable"

/** Dispatch langsung dari baris antrean. Alert milik agency lain dikonfirmasi dulu sebagai pengambilalihan. */
export function RowDispatch({ alert }: { alert: Pick<AlertSummary, "id" | "agencyCode" | "vessel"> }) {
  const [handoff, setHandoff] = useState(false)
  const [dispatched, setDispatched] = useState(false)
  const [pending, startTransition] = useTransition()
  const router = useRouter()
  const vessel = vesselLabel(alert.vessel)
  const owner = alert.agencyCode?.replace("_", " ") ?? "agency lain"

  const run = (confirmHandoff: boolean) =>
    startTransition(async () => {
      const result = await orUnreachable(dispatchAlert(alert.id, confirmHandoff))
      if (result.code === "handoff_required") {
        setHandoff(true)
        return
      }
      setHandoff(false)
      if (result.ok) {
        toastManager.add({
          type: "success",
          title: `${result.caseCode} dibuka`,
          description: vessel,
          actionProps: { children: <><ArrowUpRight aria-hidden="true" />Buka case</>, onClick: () => router.push(`/dashboard/cases/${result.caseId}`) },
        })
        // Baris baru ikut tertahan di transisi ini, jadi centangnya terbaca sebelum tombolnya hilang.
        setDispatched(true)
        await holdDone()
      } else {
        toastManager.add({ type: "error", title: `Dispatch ${vessel} gagal`, description: result.error })
        // Penolakan biasanya berarti alert sudah berubah di tempat lain.
        if (result.code !== "unreachable") router.refresh()
      }
    })

  return (
    <>
      {/* Satu tombol per baris: dibuat tenang supaya severity dan nama kapal tetap menonjol. */}
      <HoldButton
        icon={Send}
        variant="outline"
        size="sm"
        loading={pending && !handoff}
        done={dispatched}
        onConfirm={() => run(false)}
      >
        Tahan untuk dispatch<span className="sr-only"> {vessel}</span>
      </HoldButton>
      <Dialog open={handoff} onOpenChange={setHandoff}>
        <DialogPopup>
          <DialogHeader>
            <DialogTitle>Ambil alih dari {owner}?</DialogTitle>
            <DialogDescription>
              Alert {vessel} milik {owner}. Dispatch membuka case atas nama agency Anda.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" disabled={pending} onClick={() => setHandoff(false)}>Batal</Button>
            <Button loading={pending} onClick={() => run(true)}><ShieldCheck aria-hidden="true" />Ambil alih dan dispatch</Button>
          </DialogFooter>
        </DialogPopup>
      </Dialog>
    </>
  )
}
