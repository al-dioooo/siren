"use client"

import { useState } from "react"
import { Database, Trash2 } from "lucide-react"
import { HoldButton, holdDone, Panel } from "@/components/shared"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Switch } from "@/components/ui/switch"
import { toastManager } from "@/components/ui/toast"
import { postConsole } from "../api"
import type { SeedCounts } from "../types"

const number = new Intl.NumberFormat("id-ID")
const describeCounts = ({ vessels, positions, alerts, cases }: SeedCounts) =>
  `${number.format(vessels)} kapal, ${number.format(positions)} posisi, ${number.format(alerts)} alert, dan ${number.format(cases)} case`

/** Isi atau hapus data demo. Hanya baris seed_* yang tersentuh. */
export function SeedControls({ onDataChanged, className }: { onDataChanged: () => Promise<void>; className?: string }) {
  const [resetFirst, setResetFirst] = useState(true)
  const [busy, setBusy] = useState<"seed" | "reset" | null>(null)
  const [deleted, setDeleted] = useState(false)
  const [counts, setCounts] = useState<SeedCounts | null>(null)

  const seed = async () => {
    setBusy("seed")
    const data = await postConsole<{ counts: SeedCounts }>("seed", "Data demo gagal dimuat", { reset: resetFirst })
    if (data) {
      setCounts(data.counts)
      toastManager.add({ type: "success", title: "Data demo dimuat", description: `${describeCounts(data.counts)}.` })
      await onDataChanged()
    }
    setBusy(null)
  }

  const reset = async () => {
    setBusy("reset")
    if (await postConsole<{ ok: true }>("reset", "Data demo gagal dihapus")) {
      setCounts(null)
      toastManager.add({ type: "success", title: "Data demo dihapus", description: "Data GFW tidak disentuh." })
      setDeleted(true)
      await Promise.all([onDataChanged(), holdDone()])
      setDeleted(false)
    }
    setBusy(null)
  }

  return (
    <Panel title="Data demo" className={className}>
      <div className="grid gap-x-10 gap-y-6 lg:grid-cols-2">
        <div className="space-y-4">
          <h3 className="font-semibold">Muat data demo</h3>
          <Field>
            <FieldLabel>
              <Switch checked={resetFirst} onCheckedChange={setResetFirst} disabled={busy !== null} />
              Hapus data demo lama dulu
            </FieldLabel>
            <FieldDescription>Bila aktif, kapal uji yang Anda buat di halaman ini ikut terhapus.</FieldDescription>
          </Field>
          <Button disabled={busy === "reset"} loading={busy === "seed"} onClick={() => void seed()}><Database aria-hidden="true" />Muat data demo</Button>
          <p role="status" className="text-muted-foreground">
            {busy === "seed" ? "Memuat sekitar 1.000 posisi. Ini bisa memakan waktu hingga 1 menit." : counts && `Terakhir dimuat: ${describeCounts(counts)}.`}
          </p>
        </div>
        <div className="space-y-4 max-lg:border-t max-lg:pt-5">
          <h3 className="font-semibold">Hapus data demo</h3>
          <p className="max-w-prose text-muted-foreground">
            Menghapus semua kapal uji beserta posisi, alert, dan case miliknya, termasuk catatan dan lampiran case. Data GFW tidak disentuh. Penghapusan tidak bisa dibatalkan.
          </p>
          <HoldButton icon={Trash2} variant="destructive-outline" disabled={busy === "seed"} loading={busy === "reset"} done={deleted} onConfirm={() => void reset()}>
            Tahan untuk hapus data demo
          </HoldButton>
        </div>
      </div>
    </Panel>
  )
}
