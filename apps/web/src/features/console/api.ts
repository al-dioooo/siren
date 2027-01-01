import { toastManager } from "@/components/ui/toast"
import type { TestVessel } from "./types"

const BASE = "/api/v1/console"

/** POST ke konsol. Gagal = toast berisi alasan dari API, lalu null. */
export async function postConsole<T>(path: string, failure: string, body?: object): Promise<T | null> {
  const res = await fetch(`${BASE}/${path}`, {
    method: "POST",
    ...(body && { headers: { "content-type": "application/json" }, body: JSON.stringify(body) }),
  }).catch(() => null)
  if (res?.ok) return res.json()
  const reason: { error?: string } | null = res && (await res.json().catch(() => null))
  toastManager.add({ type: "error", title: failure, description: reason?.error ?? "API SIREN tidak menjawab. Periksa koneksi, lalu coba lagi." })
  return null
}

/** Null bila daftar tidak dapat dimuat. */
export async function fetchTestVessels(): Promise<TestVessel[] | null> {
  const res = await fetch(`${BASE}/vessels`).catch(() => null)
  if (!res?.ok) return null
  const { vessels }: { vessels: TestVessel[] } = await res.json()
  return vessels
}
