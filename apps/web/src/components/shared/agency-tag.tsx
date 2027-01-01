import { cn } from "@/lib/utils"

/** Kode agency; cyan karena menyatakan kewenangan. */
export function AgencyTag({ code, className }: { code: string | null; className?: string }) {
  return (
    <span className={cn("font-semibold", code ? "text-jurisdiction" : "text-muted-foreground", className)}>
      {code ? code.replace("_", " ") : "Belum ditugaskan"}
    </span>
  )
}
