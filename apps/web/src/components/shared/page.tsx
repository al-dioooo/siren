import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

/** Kerangka halaman dashboard: judul, aksi, dan jarak yang sama di semua route. */
export function Page({
  title,
  description,
  actions,
  back,
  className,
  children,
}: {
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
  back?: { href: string; label: string }
  className?: string
  children: ReactNode
}) {
  return (
    <div className={cn("mx-auto w-full max-w-360 px-4 pt-5 pb-10 md:px-6", className)}>
      {back && (
        <Link
          href={back.href}
          className="group mb-2 inline-flex items-center gap-1.5 rounded-md pr-2 text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeft className="size-4 transition-transform duration-180 ease-(--ease-out-expo) group-hover:-translate-x-0.5" aria-hidden="true" />
          {back.label}
        </Link>
      )}
      <header className="mb-5 flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <h1 className="text-balance font-semibold text-2xl leading-tight">{title}</h1>
          {description && <p className="mt-1 max-w-[75ch] text-pretty text-muted-foreground">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </header>
      {children}
    </div>
  )
}
