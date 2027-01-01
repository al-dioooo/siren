"use client"

import { Form } from "@base-ui/react/form"
import { LocateFixed, Pause, Play, Plus, StepForward } from "lucide-react"
import Link from "next/link"
import { useEffect, useEffectEvent, useRef, useState } from "react"
import { Facts, Panel } from "@/components/shared"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { toastManager } from "@/components/ui/toast"
import { formatPosition, vesselLabel } from "@/lib/format"
import { formatDateTime } from "@/lib/relative-time"
import { postConsole } from "../api"
import type { TestVessel, VesselPosition } from "../types"
import { NumberField, VesselField } from "./fields"

const AUTOPLAY_INTERVAL_MS = 2_000

/** Buat kapal uji, lalu gerakkan sekali atau terus-menerus. */
export function VesselSimulator({
  vessels,
  onVesselsChanged,
  onMoved,
  className,
}: {
  vessels: TestVessel[]
  onVesselsChanged: () => Promise<void>
  onMoved: (id: string, position: VesselPosition) => void
  className?: string
}) {
  const [name, setName] = useState("")
  const [lat, setLat] = useState("4.5")
  const [lng, setLng] = useState("107.5")
  const [spawning, setSpawning] = useState(false)

  const [vesselId, setVesselId] = useState<string | null>(null)
  const [heading, setHeading] = useState("")
  const [speed, setSpeed] = useState("12")
  const [minutes, setMinutes] = useState("30")
  const [stepping, setStepping] = useState(false)
  const [autoPlay, setAutoPlay] = useState(false)
  const stepInFlight = useRef(false)
  const moveForm = useRef<Form.Actions>(null)

  // Kapal terpilih bisa hilang setelah data demo dihapus.
  const selected = vessels.find((v) => v.id === vesselId) ?? null
  const activeId = selected?.id ?? null
  const running = autoPlay && activeId !== null

  const spawn = async () => {
    setSpawning(true)
    const data = await postConsole<{ vessel: TestVessel }>("vessels", "Kapal uji gagal dibuat", {
      name: name.trim() || undefined,
      lat: Number(lat),
      lng: Number(lng),
    })
    if (data) {
      await onVesselsChanged()
      setAutoPlay(false)
      setVesselId(data.vessel.id)
      toastManager.add({ type: "success", title: `${vesselLabel(data.vessel)} dibuat`, description: `MMSI ${data.vessel.mmsi}, siap digerakkan.` })
    }
    setSpawning(false)
  }

  /** False bila langkah gagal. Langkah yang tumpang tindih dilewati. */
  const step = async (id: string): Promise<boolean> => {
    if (stepInFlight.current) return true
    stepInFlight.current = true
    const data = await postConsole<{ position: VesselPosition }>(`vessels/${encodeURIComponent(id)}/step`, "Kapal gagal digerakkan", {
      ...(heading !== "" && { headingDeg: Number(heading) }),
      sogKnots: Number(speed),
      stepMinutes: Number(minutes),
    })
    stepInFlight.current = false
    if (data) onMoved(id, data.position)
    return data !== null
  }

  const stepOnce = async () => {
    if (!activeId) return
    setStepping(true)
    await step(activeId)
    setStepping(false)
  }

  const tick = useEffectEvent(async (id: string) => {
    if (!(await step(id))) setAutoPlay(false)
  })
  useEffect(() => {
    if (!autoPlay || !activeId) return
    const interval = setInterval(() => void tick(activeId), AUTOPLAY_INTERVAL_MS)
    return () => clearInterval(interval)
  }, [autoPlay, activeId])

  const position = selected?.lastPosition
  return (
    <Panel
      title="Simulator kapal"
      className={className}
      actions={
        <Button variant="ghost" size="sm" render={<Link href="/dashboard" />}>
          <LocateFixed aria-hidden="true" />
          Lihat di peta
        </Button>
      }
    >
      <Form onFormSubmit={() => void spawn()} className="space-y-4">
        <h3 className="font-semibold">Buat kapal uji</h3>
        <Field>
          <FieldLabel>Nama (opsional)</FieldLabel>
          <Input value={name} maxLength={64} onChange={(e) => setName(e.target.value)} placeholder="Nama dibuat otomatis" />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <NumberField label="Lintang" value={lat} onChange={setLat} min={-15} max={10} step="any" description="Negatif untuk lintang selatan" />
          <NumberField label="Bujur" value={lng} onChange={setLng} min={90} max={145} step="any" />
        </div>
        <Button type="submit" loading={spawning}><Plus aria-hidden="true" />Buat kapal uji</Button>
      </Form>

      <Form actionsRef={moveForm} onFormSubmit={() => void stepOnce()} className="mt-6 space-y-4 border-t pt-5">
        <h3 className="font-semibold">Gerakkan kapal</h3>
        <VesselField
          vessels={vessels}
          value={activeId}
          onChange={(id) => {
            setAutoPlay(false)
            setVesselId(id)
          }}
        />
        <div className="grid gap-3 sm:grid-cols-3">
          <NumberField label="Arah (derajat)" value={heading} onChange={setHeading} min={0} max={360} step="any" optional="Arah terakhir" description="0 ke utara, 90 ke timur" />
          <NumberField label="Kecepatan (knot)" value={speed} onChange={setSpeed} min={0} max={30} step="any" />
          <NumberField label="Durasi langkah (menit)" value={minutes} onChange={setMinutes} min={1} max={120} step="any" />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="submit" variant="outline" disabled={!activeId || running} loading={stepping}><StepForward aria-hidden="true" />Gerakkan sekali</Button>
          <Button
            variant="secondary"
            disabled={!activeId}
            onClick={(e) => {
              if (!running && !e.currentTarget.form!.checkValidity()) {
                moveForm.current?.validate()
                return
              }
              setAutoPlay(!running)
            }}
          >
            {running ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
            {running ? "Hentikan gerak otomatis" : "Mulai gerak otomatis"}
          </Button>
          <p role="status" className="text-muted-foreground">{running && "Satu langkah tiap 2 detik"}</p>
        </div>
      </Form>

      {position && (
        <Facts
          className="mt-4"
          items={[
            ["Posisi terakhir", formatPosition(position.lat, position.lng)],
            ["Arah", position.cog !== null && `${position.cog}°`],
            ["Waktu posisi", formatDateTime(position.timestamp)],
          ]}
        />
      )}
      <p className="mt-3 text-muted-foreground text-xs">Peta Command menyegarkan posisi kapal tiap 60 detik.</p>
    </Panel>
  )
}
