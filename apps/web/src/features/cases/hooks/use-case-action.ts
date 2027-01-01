"use client"

import { useTransition } from "react"
import { toastManager } from "@/components/ui/toast"
import type { CaseActionResult } from "../actions/actions"

interface CaseActionOptions {
  success: string
  failure: string
  /** Ditunggu sebelum data baru tampil, supaya konfirmasi di tombol sempat terbaca. */
  onSuccess?: () => void | Promise<void>
}

/** Jalankan satu perubahan case dan laporkan hasilnya. Isian tetap ada bila gagal. */
export function useCaseAction() {
  const [pending, startTransition] = useTransition()
  const run = (action: () => Promise<CaseActionResult>, { success, failure, onSuccess }: CaseActionOptions) =>
    startTransition(async () => {
      // Jaringan putus melempar error; tanpa ini seluruh halaman diganti error boundary.
      const result = await action().catch((): CaseActionResult => ({ ok: false, error: "API SIREN tidak menjawab. Periksa koneksi, lalu coba lagi." }))
      if (!result.ok) {
        toastManager.add({ type: "error", title: failure, description: result.error })
        return
      }
      toastManager.add({ type: "success", title: success })
      await onSuccess?.()
    })
  return { pending, run }
}
