"use client"

import { RouteError } from "@/components/shared"

export default function DarkVesselsError({ unstable_retry }: { error: Error; unstable_retry: () => void }) {
  return <RouteError title="Dark vessels belum bisa dimuat" retry={unstable_retry} />
}
