"use client"

import { RouteError } from "@/components/shared"

export default function AlertsError({ unstable_retry }: { error: Error; unstable_retry: () => void }) {
  return <RouteError title="Alerts belum bisa dimuat" retry={unstable_retry} />
}
