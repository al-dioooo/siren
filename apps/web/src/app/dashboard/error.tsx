"use client"

import { RouteError } from "@/components/shared"

export default function DashboardError({ unstable_retry }: { error: Error; unstable_retry: () => void }) {
  return <RouteError title="Command belum bisa dimuat" retry={unstable_retry} />
}
