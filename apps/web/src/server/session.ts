import { redirect } from "next/navigation"
import { cache } from "react"
import type { AgencyCode } from "@siren/shared/constants"
import { apiFetch } from "./api"

export interface SessionUser {
  id: string
  name: string
  email: string
  role: string
  agency: { id: string; code: AgencyCode; name: string } | null
  tutorialCompletedAt: string | null
}

/** Profil user aktif; redirect ke /login bila sesi habis. */
export const getSessionOrRedirect = cache(async (): Promise<SessionUser> => {
  const res = await apiFetch("/api/v1/me")
  if (res.status === 401) redirect("/login")
  if (!res.ok) throw new Error(`API /me gagal: ${res.status}`)
  return res.json()
})

export function isAdmin(user: SessionUser): boolean {
  return user.role.toLowerCase() === "admin"
}

/** Kewenangan yang dibutuhkan komponen client untuk menentukan aksi alert. */
export function toViewer(user: SessionUser): { agencyCode: AgencyCode | null; isAdmin: boolean } {
  return { agencyCode: user.agency?.code ?? null, isAdmin: isAdmin(user) }
}
