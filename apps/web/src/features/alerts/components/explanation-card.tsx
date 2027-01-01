"use client"

import { useEffect, useState } from "react"
import { RefreshCw } from "lucide-react"
import { Panel } from "@/components/shared"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

/**
 * Analisis SIREN. Yang sudah tersimpan langsung tampil; yang belum dibuat oleh
 * API saat halaman dibuka, lalu disimpan di sana.
 */
export function ExplanationCard({ alertId, initialExplanation }: { alertId: string; initialExplanation: string | null }) {
  const [explanation, setExplanation] = useState(initialExplanation)
  const [failed, setFailed] = useState(false)
  const needed = !explanation && !failed

  useEffect(() => {
    if (!needed) return
    let cancelled = false
    fetch(`/api/v1/alerts/${encodeURIComponent(alertId)}/explanation`)
      .then((res) => (res.ok ? (res.json() as Promise<{ explanation: string }>) : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((data) => {
        if (!cancelled) setExplanation(data.explanation)
      })
      .catch(() => {
        if (!cancelled) setFailed(true)
      })
    return () => {
      cancelled = true
    }
  }, [alertId, needed])

  return (
    <Panel title="Analisis SIREN">
      <div aria-live="polite" aria-busy={needed}>
        {explanation ? (
          <>
            <p className="max-w-prose whitespace-pre-line text-[0.9375rem] leading-relaxed">{explanation}</p>
            <p className="mt-3 text-muted-foreground text-xs">Ditulis otomatis dari bukti deteksi di halaman ini.</p>
          </>
        ) : failed ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-muted-foreground">Analisis belum bisa dibuat. Bukti dan dasar hukum di halaman ini tetap lengkap.</p>
            <Button variant="outline" onClick={() => setFailed(false)}><RefreshCw aria-hidden="true" />Coba lagi</Button>
          </div>
        ) : (
          <>
            <p className="mb-3 text-muted-foreground">Menyusun analisis dari bukti deteksi.</p>
            <div className="max-w-prose space-y-2" aria-hidden="true">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          </>
        )}
      </div>
    </Panel>
  )
}
