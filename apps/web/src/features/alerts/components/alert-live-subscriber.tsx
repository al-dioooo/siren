"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { LocateFixed } from "lucide-react"
import { useQueryState, parseAsStringLiteral } from "nuqs"
import { RULE_LABELS, type RuleType, type Severity } from "@siren/shared/constants"
import { SEVERITY_LABELS } from "@/components/shared"
import { toastManager } from "@/components/ui/toast"
import { emitRtAlert, emitRtStatus, requestAlertSelect } from "@/lib/realtime-events"

type AlertRow = {
  id: string
  lat: number
  lng: number
  severity: Severity
  rule_type: RuleType
  assigned_agency_id: string | null
}

const STREAM_URL = "/api/v1/alerts/stream"
/** Lebih lama dari toast biasa: muncul tanpa diminta, operator bisa sedang melihat ke tempat lain. */
const TOAST_MS = 10_000
const REOPEN_MS = 5_000

/**
 * SSE dari API (trigger pg_notify pada INSERT Alert) → router.refresh() + toast
 * + event untuk sonar ping di peta. Filter agency saat
 * scope=mine. EventSource menyambung ulang sendiri saat koneksi putus, tetapi
 * berhenti selamanya bila dijawab selain 200 (mis. API sedang restart), jadi
 * kasus itu dibuka ulang di sini.
 */
export function AlertLiveSubscriber({ agencyId }: { agencyId: string | null }) {
  const router = useRouter()
  const [scope] = useQueryState("scope", parseAsStringLiteral(["mine", "all"]).withDefault("mine"))

  useEffect(() => {
    let source: EventSource
    let reopen: ReturnType<typeof setTimeout> | undefined

    const onReady = () => emitRtStatus({ status: "live" })
    const onError = () => {
      emitRtStatus({ status: "idle" })
      if (source.readyState === EventSource.CLOSED) {
        reopen = setTimeout(() => {
          open()
          // Alert yang masuk selama terputus tidak dikirim ulang oleh stream.
          router.refresh()
        }, REOPEN_MS)
      }
    }

    const onAlert = (event: MessageEvent<string>) => {
      let alert: AlertRow
      try {
        alert = JSON.parse(event.data) as AlertRow
      } catch {
        console.warn("[realtime] payload alert tidak valid")
        return
      }
      // Scope mine → abaikan alert agency lain (filter client-side:
      // satu stream untuk kedua scope, toggle tanpa resubscribe)
      if (scope === "mine" && agencyId && alert.assigned_agency_id !== agencyId) {
        return
      }
      emitRtAlert({ id: alert.id, lat: alert.lat, lng: alert.lng, severity: alert.severity })
      const toastId = toastManager.add({
        type: "info",
        timeout: TOAST_MS,
        title: `Alert baru: ${SEVERITY_LABELS[alert.severity]}`,
        description: RULE_LABELS[alert.rule_type] ?? alert.rule_type,
        actionProps: {
          children: <><LocateFixed aria-hidden="true" />Lihat</>,
          onClick: () => {
            toastManager.close(toastId)
            if (!requestAlertSelect(alert.id)) router.push(`/dashboard/alerts/${alert.id}`)
          },
        },
      })
      router.refresh()
    }

    function open() {
      // Same-origin: cookie session Better Auth ikut otomatis.
      source = new EventSource(STREAM_URL)
      source.addEventListener("ready", onReady)
      source.addEventListener("alert", onAlert)
      source.addEventListener("error", onError)
    }
    open()

    return () => {
      clearTimeout(reopen)
      source.close()
      emitRtStatus({ status: "idle" })
    }
  }, [router, scope, agencyId])

  return null
}
