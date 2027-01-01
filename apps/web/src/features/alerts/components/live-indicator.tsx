"use client"

import { useEffect, useState } from "react"
import { RT_STATUS_EVENT, type RtStatusDetail } from "@/lib/realtime-events"
import { cn } from "@/lib/utils"

/** Status koneksi alert realtime. */
export function LiveIndicator() {
  const [live, setLive] = useState(false)
  useEffect(() => {
    const onStatus = (event: Event) => setLive((event as CustomEvent<RtStatusDetail>).detail.status === "live")
    window.addEventListener(RT_STATUS_EVENT, onStatus)
    return () => window.removeEventListener(RT_STATUS_EVENT, onStatus)
  }, [])

  return (
    <span
      role="status"
      title={live ? "Alert baru masuk otomatis" : "Koneksi realtime terputus, mencoba lagi"}
      className={cn("mr-1 hidden items-center gap-2 whitespace-nowrap md:inline-flex", !live && "text-muted-foreground")}
    >
      <span aria-hidden="true" className={cn("size-2 rounded-full", live ? "bg-detection" : "border border-muted-foreground")} />
      {live ? "Live" : "Terputus"}
    </span>
  )
}
