"use client"

import { useEffect, useState } from "react"
import { ALERT_DISPATCHED_EVENT } from "@/lib/realtime-events"

/** Satu cincin sonar saat alert di marker ini berhasil di-dispatch. Tanpa `alertId`, peta hanya memuat satu alert. */
export function DispatchEcho({ alertId }: { alertId?: string }) {
  const [echo, setEcho] = useState(0)
  useEffect(() => {
    const onDispatched = (event: Event) => {
      if (!alertId || (event as CustomEvent<string>).detail === alertId) setEcho((n) => n + 1)
    }
    window.addEventListener(ALERT_DISPATCHED_EVENT, onDispatched)
    return () => window.removeEventListener(ALERT_DISPATCHED_EVENT, onDispatched)
  }, [alertId])
  if (echo === 0) return null
  return <span key={echo} className="pointer-events-none absolute size-64 animate-sonar rounded-full border-2 border-detection" />
}
