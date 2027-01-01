"use client"

import { SEVERITIES, type Severity } from "@siren/shared/constants"
import { CHART_COLORS, EChart } from "@/components/shared/echart"
import { SEVERITY_LABELS } from "@/components/shared"
import { formatCount, formatLongDay, formatShortDay } from "../summary"

/** Sampai sebanyak ini, total tiap hari muat ditulis di atas batang. */
const MAX_LABELED_DAYS = 14

export default function DailyChartCanvas({ days, daily, note }: { days: string[]; daily: Record<Severity, number[]>; note: string }) {
  const labeled = days.length <= MAX_LABELED_DAYS
  const totals = days.map((_, i) => SEVERITIES.reduce((total, severity) => total + daily[severity][i]!, 0))
  return (
    <EChart
      label="Alert per hari menurut severity"
      summary={note}
      className="h-72 short:h-60"
      option={{
        grid: { left: 0, right: 0, top: labeled ? 24 : 8, bottom: 0, outerBoundsMode: "same", outerBoundsContain: "axisLabel" },
        xAxis: { type: "category", data: days.map(formatShortDay), axisLabel: { hideOverlap: true } },
        yAxis: { type: "value", minInterval: 1, splitNumber: 4 },
        tooltip: {
          trigger: "axis",
          axisPointer: { type: "shadow" },
          confine: true,
          formatter: ([first]: { dataIndex: number }[]) => {
            const i = first!.dataIndex
            const parts = SEVERITIES.filter((severity) => daily[severity][i]! > 0).map(
              (severity) => `<br><span style="color:${CHART_COLORS.mutedForeground}">${SEVERITY_LABELS[severity]}</span> ${formatCount(daily[severity][i]!)}`,
            )
            return `<b>${formatLongDay(days[i]!)}</b><br>${formatCount(totals[i]!)} alert${parts.join("")}`
          },
        },
        // Critical di dasar tumpukan: garis awalnya sama, jadi paling mudah dibandingkan antar hari.
        series: SEVERITIES.map((severity, index) => ({
          type: "bar",
          stack: "severity",
          name: SEVERITY_LABELS[severity],
          data: daily[severity],
          barCategoryGap: "24%",
          barMaxWidth: 48,
          itemStyle: { color: CHART_COLORS.severity[severity] },
          label: {
            show: index === SEVERITIES.length - 1 && labeled,
            position: "top",
            color: CHART_COLORS.foreground,
            fontSize: 12,
            formatter: ({ dataIndex }: { dataIndex: number }) => formatCount(totals[dataIndex]!),
          },
        })),
      }}
    />
  )
}
