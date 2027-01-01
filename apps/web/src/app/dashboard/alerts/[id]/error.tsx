"use client"

import { RouteError } from "@/components/shared"

export default function AlertDetailError({ unstable_retry }: { error: Error; unstable_retry: () => void }) {
  return <RouteError title="Alert ini belum bisa dimuat" retry={unstable_retry} />
}
