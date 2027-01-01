import { headers } from "next/headers"

/**
 * Fetch ke API dari Server Component atau Server Action dengan meneruskan cookie
 * request. Web tidak pernah menyentuh database langsung.
 */
export async function apiFetch(path: string, init?: RequestInit): Promise<Response> {
  const cookie = (await headers()).get("cookie") ?? ""
  const base = process.env.API_BASE_URL ?? "http://localhost:4000"
  return fetch(`${base}${path}`, { ...init, headers: { cookie, ...init?.headers }, cache: "no-store" })
}

/** Waktu server saat respons dibuat, dari header Date. */
export function responseTime(res: Response): number {
  const date = res.headers.get("date")
  return date ? Date.parse(date) : Date.now()
}
