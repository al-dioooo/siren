"use client"

import { RefreshCw, TriangleAlert } from "lucide-react"
import { useState } from "react"
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { fetchTestVessels } from "../api"
import type { TestVessel } from "../types"
import { AlertInjector } from "./alert-injector"
import { EngineTrigger } from "./engine-trigger"
import { SeedControls } from "./seed-controls"
import { VesselSimulator } from "./vessel-simulator"

/** Daftar kapal uji dipakai simulator dan injektor, jadi dipegang di sini. */
export function ConsolePanels({ initialVessels }: { /** Null bila gagal dimuat di server. */ initialVessels: TestVessel[] | null }) {
  const [vessels, setVessels] = useState(initialVessels ?? [])
  const [failed, setFailed] = useState(initialVessels === null)
  const [retrying, setRetrying] = useState(false)

  // Jika gagal, daftar lama tetap dipakai.
  const refresh = async () => {
    const next = await fetchTestVessels()
    setFailed(next === null)
    if (next) setVessels(next)
  }
  const retry = async () => {
    setRetrying(true)
    await refresh()
    setRetrying(false)
  }

  return (
    <div className="space-y-4">
      {failed && (
        <Alert variant="error">
          <TriangleAlert aria-hidden="true" />
          <AlertTitle>Daftar kapal uji belum bisa dimuat</AlertTitle>
          <AlertDescription>Simulator dan injeksi alert memerlukan daftar ini.</AlertDescription>
          <AlertAction>
            <Button variant="outline" size="sm" loading={retrying} onClick={() => void retry()}><RefreshCw aria-hidden="true" />Coba lagi</Button>
          </AlertAction>
        </Alert>
      )}
      <div className="grid items-start gap-4 lg:grid-cols-2 lg:grid-rows-[auto_1fr_auto]">
        <VesselSimulator
          className="lg:row-span-2"
          vessels={vessels}
          onVesselsChanged={refresh}
          onMoved={(id, lastPosition) => setVessels((list) => list.map((v) => (v.id === id ? { ...v, lastPosition } : v)))}
        />
        <AlertInjector vessels={vessels} />
        <EngineTrigger />
        <SeedControls className="lg:col-span-2" onDataChanged={refresh} />
      </div>
    </div>
  )
}
