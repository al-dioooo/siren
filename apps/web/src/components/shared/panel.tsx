import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

/** Permukaan berjudul. Jangan disarangkan; pakai jarak atau garis di dalamnya. */
export function Panel({
  title,
  actions,
  flush = false,
  className,
  children,
}: {
  title?: ReactNode
  actions?: ReactNode
  /** Isi menempel ke tepi, untuk tabel dan peta. */
  flush?: boolean
  className?: string
  children: ReactNode
}) {
  return (
    <section className={cn("overflow-hidden rounded-2xl border bg-card", className)}>
      {(title || actions) && (
        <div className="flex min-h-12 items-center justify-between gap-3 px-5 pt-3.5 pb-2">
          {title && <h2 className="font-semibold text-base">{title}</h2>}
          {actions}
        </div>
      )}
      <div className={cn(!flush && "px-5 pb-5", !flush && !title && !actions && "pt-5")}>{children}</div>
    </section>
  )
}
