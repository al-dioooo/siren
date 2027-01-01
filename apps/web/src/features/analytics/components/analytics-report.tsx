import Link from "next/link"
import { Building2 } from "lucide-react"
import { RULE_LABELS } from "@siren/shared/constants"
import { AgencyTag, Panel, SeverityLabel } from "@/components/shared"
import { Button } from "@/components/ui/button"
import { formatCount, type AnalyticsSummary } from "../summary"
import { DailyChart } from "./daily-chart"
import { ShareBars } from "./share-bars"

export function AnalyticsReport({
  summary,
  allAgenciesHref,
}: {
  summary: AnalyticsSummary
  /** Rentang yang sama tanpa filter agency. Null bila filter tidak aktif. */
  allAgenciesHref: string | null
}) {
  return (
    <>
      <section aria-label="Ringkasan" className="mb-6 max-w-3xl">
        <h2 className="text-balance font-semibold text-xl leading-snug">{summary.headline}</h2>
        {summary.details.map((sentence) => (
          <p key={sentence} className="mt-1 text-pretty text-[0.9375rem] text-muted-foreground">{sentence}</p>
        ))}
      </section>

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Panel title="Alert per hari" className="lg:col-span-2">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
            <p className="text-muted-foreground">{summary.dailyNote}</p>
            <ul className="flex flex-wrap gap-x-5 gap-y-1">
              {summary.severities.map(({ key, count }) => (
                <li key={key} className="flex items-baseline gap-2">
                  <SeverityLabel severity={key} />
                  <span className="tabular-nums">{formatCount(count)}</span>
                </li>
              ))}
            </ul>
          </div>
          <DailyChart days={summary.days} daily={summary.daily} note={summary.dailyNote} />
        </Panel>

        <Panel title="Menurut pelanggaran">
          <ShareBars tone="detection" total={summary.total} items={summary.rules.map(({ key, count }) => ({ id: key, label: RULE_LABELS[key], count }))} />
        </Panel>

        <Panel
          title="Menurut agency"
          actions={
            allAgenciesHref && (
              <Button variant="ghost" size="sm" render={<Link href={allAgenciesHref} />}>
                <Building2 aria-hidden="true" />
                Bandingkan semua agency
              </Button>
            )
          }
        >
          <ShareBars tone="jurisdiction" total={summary.total} items={summary.agencies.map(({ key, count }) => ({ id: key ?? "none", label: <AgencyTag code={key} />, count }))} />
        </Panel>
      </div>
    </>
  )
}
