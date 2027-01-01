"use client"

import { RouteError } from "@/components/shared"

export default function AuditError({ unstable_retry }: { unstable_retry: () => void }) {
  return <RouteError title="Audit belum bisa dimuat" retry={unstable_retry} />
}
