"use client"

import { RouteError } from "@/components/shared"

export default function VesselsError({ unstable_retry }: { error: Error; unstable_retry: () => void }) {
  return <RouteError title="Vessels belum bisa dimuat" retry={unstable_retry} />
}
