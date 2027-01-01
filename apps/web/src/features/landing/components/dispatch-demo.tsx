"use client"

import { useRef, useState } from "react"
import { RotateCcw, Send } from "lucide-react"
import { AGENCY_CODES, type AgencyCode } from "@siren/shared/constants"
import { AgencyTag, HoldButton, holdDone, SeverityLabel, StatusBadge, Timeline } from "@/components/shared"
import { Button } from "@/components/ui/button"
import { formatClock } from "@/lib/relative-time"
import { cn } from "@/lib/utils"
import { ALERT_AT, duration, LAST_SIGNAL, sceneTime, SIGNAL_BACK, TARGET } from "../replay-scene"

const AGENCY_NAMES: Record<AgencyCode, string> = {
  PSDKP: "Pengawasan Sumber Daya Kelautan dan Perikanan",
  BAKAMLA: "Badan Keamanan Laut",
  KKP: "Kementerian Kelautan dan Perikanan",
  POLRI: "Kepolisian Perairan",
  TNI_AL: "Tentara Nasional Indonesia Angkatan Laut",
}
/** Kapal berbendera Indonesia diteruskan ke PSDKP. */
const ASSIGNED: AgencyCode = "PSDKP"

/** Alert dari hero, sekarang bisa di-dispatch. Semuanya lokal; tidak ada data yang dikirim. */
export function DispatchDemo() {
  const [dispatched, setDispatched] = useState(false)
  const [confirmed, setConfirmed] = useState(false)
  const card = useRef<HTMLDivElement>(null)

  // Tombol yang baru ditekan hilang, jadi fokus dijaga di kartunya.
  const change = (next: boolean) => {
    setDispatched(next)
    setConfirmed(false)
    card.current?.focus()
  }
  const dispatch = async () => {
    setConfirmed(true)
    await holdDone()
    change(true)
  }

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[1fr_24rem] lg:gap-20">
      <ul aria-label="Agency di SIREN" className="divide-y border-y max-lg:order-last">
        {AGENCY_CODES.map((code) => {
          const handling = dispatched && code === ASSIGNED
          return (
            <li key={code} className={cn("-mx-3 flex flex-wrap items-baseline gap-x-5 px-3 py-4 transition-colors duration-320", handling && "bg-secondary")}>
              <AgencyTag code={code} className="w-32 text-2xl" />
              <span className="text-base text-muted-foreground">{AGENCY_NAMES[code]}</span>
              {handling && <span className="ml-auto animate-rise font-semibold">Menangani contoh ini</span>}
            </li>
          )
        })}
      </ul>

      <div ref={card} tabIndex={-1} role="group" aria-label="Contoh alert" className="rounded-2xl border bg-card p-5 outline-none">
        <div className="mb-3 flex items-center justify-between gap-2">
          <StatusBadge status={dispatched ? "dispatched" : "new"} />
          <span className="text-muted-foreground">Contoh</span>
        </div>
        <h3 className="font-semibold text-2xl leading-tight">{TARGET.name}</h3>
        <p className="mt-1 flex items-center gap-2">
          <SeverityLabel severity="critical" />
          <span className="text-muted-foreground">AIS Gap</span>
        </p>
        <p className="my-4 text-base leading-snug">Sinyal AIS hilang selama {duration(SIGNAL_BACK - LAST_SIGNAL)} di WPP-718.</p>
        <div aria-live="polite">
          <Timeline
            compact
            items={[
              { id: "last", time: formatClock(sceneTime(LAST_SIGNAL)), label: "Sinyal AIS terakhir" },
              { id: "alert", time: formatClock(sceneTime(ALERT_AT)), label: "Alert dibuat" },
              dispatched
                ? { id: "case", time: "Kini", label: `Case dibuka untuk ${ASSIGNED}` }
                : { id: "now", time: "Kini", label: "Belum ada tindakan", pending: true },
            ]}
          />
        </div>
        <div className="mt-5">
          {dispatched ? (
            <Button size="lg" variant="outline" onClick={() => change(false)}>
              <RotateCcw aria-hidden="true" />
              Ulangi contoh
            </Button>
          ) : (
            <HoldButton icon={Send} size="lg" done={confirmed} onConfirm={() => void dispatch()}>Tahan untuk dispatch</HoldButton>
          )}
        </div>
      </div>
    </div>
  )
}
