import type { ActionResult } from "./actions/actions"

/** Jaringan putus melempar error; tanpa ini seluruh halaman diganti error boundary dan isian hilang. */
export function orUnreachable(action: Promise<ActionResult>): Promise<ActionResult> {
  return action.catch(() => ({ ok: false, code: "unreachable", error: "API SIREN tidak menjawab. Periksa koneksi, lalu coba lagi." }))
}
