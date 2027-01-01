"use client"

// ECharts modular: hanya core, chart, dan komponen yang dipakai supaya chunk tetap kecil.
// Impor file ini dari modul yang dimuat lewat next/dynamic, bukan dari halaman langsung.
import { useEffect, useId, useRef } from "react"
import * as echarts from "echarts/core"
import { BarChart } from "echarts/charts"
import { GridComponent, TooltipComponent } from "echarts/components"
import { CanvasRenderer } from "echarts/renderers"
import type { EChartsCoreOption } from "echarts/core"
import { cn } from "@/lib/utils"

echarts.use([BarChart, GridComponent, TooltipComponent, CanvasRenderer])

/** Cermin token app/globals.css: canvas tidak bisa membaca variabel CSS. Ubah keduanya bersamaan. */
export const CHART_COLORS = {
  foreground: "#f4f4f5",
  mutedForeground: "#a3a3aa",
  popover: "#1c1c1f",
  border: "rgba(255, 255, 255, 0.09)",
  input: "rgba(255, 255, 255, 0.17)",
  severity: { critical: "#ef4444", high: "#f97316", medium: "#eab308", low: "#60a5fa" },
} as const

const AXIS_LABEL = { color: CHART_COLORS.mutedForeground, fontSize: 12 }

const THEME = {
  categoryAxis: {
    axisLine: { lineStyle: { color: CHART_COLORS.input } },
    axisTick: { show: false },
    axisLabel: AXIS_LABEL,
  },
  valueAxis: {
    splitLine: { lineStyle: { color: CHART_COLORS.border } },
    axisLabel: AXIS_LABEL,
  },
  tooltip: {
    backgroundColor: CHART_COLORS.popover,
    borderColor: CHART_COLORS.border,
    padding: [8, 12],
    textStyle: { color: CHART_COLORS.foreground, fontSize: 13 },
    axisPointer: { shadowStyle: { color: CHART_COLORS.border } },
  },
}

/** Chart bertema SIREN. Canvas tidak terbaca pembaca layar, jadi `label` dan `summary` wajib. */
export function EChart({
  option,
  label,
  summary,
  className,
}: {
  option: EChartsCoreOption
  /** Nama chart, mis. "Alert per hari". */
  label: string
  /** Isi chart dalam kalimat, untuk pembaca layar. */
  summary: string
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const chartRef = useRef<echarts.ECharts | null>(null)
  const summaryId = useId()

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const { fontFamily } = getComputedStyle(document.documentElement)
    const chart = echarts.init(el, { ...THEME, textStyle: { color: CHART_COLORS.mutedForeground, fontFamily } })
    chartRef.current = chart
    const observer = new ResizeObserver(() => chart.resize())
    observer.observe(el)
    return () => {
      observer.disconnect()
      chart.dispose()
      chartRef.current = null
    }
  }, [])

  useEffect(() => {
    const animation = !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    chartRef.current?.setOption({ animation, animationDuration: 320, animationDurationUpdate: 320, ...option }, true)
  }, [option])

  return (
    <>
      <div ref={ref} role="img" aria-label={label} aria-describedby={summaryId} className={cn("h-72 w-full", className)} />
      <p id={summaryId} className="sr-only">{summary}</p>
    </>
  )
}
