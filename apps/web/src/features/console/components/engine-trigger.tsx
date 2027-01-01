"use client"

import { Form } from "@base-ui/react/form"
import { Play } from "lucide-react"
import { useState } from "react"
import { Facts, Panel } from "@/components/shared"
import { Button } from "@/components/ui/button"
import { toastManager } from "@/components/ui/toast"
import { formatDateTime } from "@/lib/relative-time"
import { postConsole } from "../api"
import type { EngineRunResult } from "../types"
import { NumberField } from "./fields"

/** Jalankan kelima aturan deteksi sekarang juga. */
export function EngineTrigger() {
  const [windowHours, setWindowHours] = useState("")
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<EngineRunResult | null>(null)

  const run = async () => {
    setBusy(true)
    const data = await postConsole<EngineRunResult>("engine/run", "Alert engine gagal dijalankan", windowHours === "" ? {} : { windowHours: Number(windowHours) })
    if (data) {
      setResult(data)
      toastManager.add({ type: "success", title: "Alert engine selesai", description: data.created > 0 ? `${data.created} alert baru dibuat.` : "Tidak ada alert baru." })
    }
    setBusy(false)
  }

  return (
    <Panel title="Alert engine">
      <Form onFormSubmit={() => void run()} className="space-y-4">
        <NumberField
          label="Periksa berapa jam terakhir"
          value={windowHours}
          onChange={setWindowHours}
          min={1}
          max={168}
          step="any"
          optional="Sejak run terakhir"
          className="max-w-64"
        />
        <Button type="submit" loading={busy}><Play aria-hidden="true" />Jalankan engine</Button>
      </Form>
      {result && (
        <Facts
          className="mt-4"
          items={[
            ["Dihitung sejak", formatDateTime(result.windowStart)],
            ["Kandidat", result.candidates],
            ["Alert baru", result.created],
            ["Duplikat dilewati", result.deduped],
            ["Tidak valid", result.invalid],
          ]}
        />
      )}
      <p className="mt-4 text-muted-foreground text-xs">
        Memeriksa data dengan 5 aturan deteksi. Run dari sini ikut memajukan titik awal run terjadwal berikutnya.
      </p>
    </Panel>
  )
}
