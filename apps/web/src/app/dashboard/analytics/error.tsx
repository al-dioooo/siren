"use client"

import { RouteError } from "@/components/shared"

export default function AnalyticsError({ unstable_retry }: { unstable_retry: () => void }) {
  return <RouteError title="Statistik belum bisa dimuat" retry={unstable_retry} />
}
