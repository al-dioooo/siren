import { cn } from "@/lib/utils"

/** Lambang dan nama produk. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5 font-heading font-semibold text-lg", className)}>
      <svg viewBox="0 0 24 24" className="size-6 text-detection" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
        <circle cx="12" cy="12" r="2.5" fill="currentColor" stroke="none" />
        <path d="M6.7 6.7a7.5 7.5 0 0 0 0 10.6M17.3 6.7a7.5 7.5 0 0 1 0 10.6" strokeLinecap="round" />
        <circle cx="12" cy="12" r="11" />
      </svg>
      SIREN
    </span>
  )
}
