import { ChevronDown, ExternalLink } from "lucide-react"
import { Panel } from "@/components/shared"
import type { AlertDetail } from "../alert-types"

export function AlertCitations({ citations }: { citations: AlertDetail["citations"] }) {
  return (
    <Panel title="Dasar hukum">
      {citations.length === 0 ? (
        <p className="text-muted-foreground">Belum ada pasal yang terhubung dengan pelanggaran ini.</p>
      ) : (
        <ul className="divide-y">
          {citations.map((citation) => (
            <li key={citation.lawRef}>
              <details className="group">
                <summary className="-mx-2 flex cursor-pointer list-none items-center justify-between gap-3 rounded-lg px-2 py-2.5 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:min-h-11 [&::-webkit-details-marker]:hidden">
                  <span className="min-w-0">
                    <span className="block font-semibold">{citation.lawRef}</span>
                    {citation.title !== citation.lawRef && <span className="block text-muted-foreground">{citation.title}</span>}
                  </span>
                  <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
                </summary>
                <div className="pt-1 pb-4">
                  <p className="whitespace-pre-line leading-relaxed">{citation.body}</p>
                  <a
                    href={citation.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-1.5 rounded-sm underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:min-h-11"
                  >
                    Buka sumber<span className="sr-only"> {citation.lawRef} di tab baru</span>
                    <ExternalLink className="size-3.5" aria-hidden="true" />
                  </a>
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  )
}
