"use client"

import Link, { useLinkStatus } from "next/link"
import { ChevronRight, ChevronsLeft } from "lucide-react"
import type { ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

/** Kaki daftar. API memakai cursor maju, jadi jalan mundurnya adalah kembali ke halaman pertama. */
export function Pager({
  label,
  summary,
  firstHref,
  nextHref,
}: {
  /** Nama navigasi, mis. "Halaman alert". */
  label: string
  summary: ReactNode
  /** Null bila sudah di halaman pertama. */
  firstHref: string | null
  /** Null bila ini halaman terakhir. */
  nextHref: string | null
}) {
  return (
    <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-t px-4 py-3 md:px-5">
      <p role="status" className="text-muted-foreground tabular-nums">{summary}</p>
      {(firstHref || nextHref) && (
        <nav aria-label={label} className="flex gap-2">
          {firstHref && (
            <Button variant="ghost" render={<Link href={firstHref} />}>
              <PendingIcon icon={<ChevronsLeft aria-hidden="true" />} />
              Halaman pertama
            </Button>
          )}
          {nextHref && (
            <Button variant="outline" render={<Link href={nextHref} />}>
              Berikutnya
              <PendingIcon icon={<ChevronRight aria-hidden="true" />} />
            </Button>
          )}
        </nav>
      )}
    </div>
  )
}

function PendingIcon({ icon }: { icon: ReactNode }) {
  const { pending } = useLinkStatus()
  return pending ? <Spinner /> : icon
}
