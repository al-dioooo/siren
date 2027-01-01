"use client"

import dynamic from "next/dynamic"
import { Skeleton } from "@/components/ui/skeleton"

/** ECharts hanya dimuat di browser, di chunk terpisah dari JS awal halaman. */
export const DailyChart = dynamic(() => import("./daily-chart-canvas"), {
  ssr: false,
  loading: () => <Skeleton className="h-72 w-full short:h-60" />,
})
