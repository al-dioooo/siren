"use client"

import dynamic from "next/dynamic"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import type { LocationMapProps } from "./location-map-canvas"

const LocationMapCanvas = dynamic(() => import("./location-map-canvas").then((m) => m.LocationMapCanvas), {
  ssr: false,
  loading: () => <Skeleton className="absolute inset-0 rounded-none" />,
})

/** Peta detail; mapbox-gl dimuat belakangan. Tinggi ditentukan pemanggil. */
export function LocationMap({ className, ...props }: LocationMapProps & { className?: string }) {
  return (
    <div className={cn("relative isolate h-80 overflow-hidden rounded-2xl bg-card", className)}>
      <LocationMapCanvas {...props} />
    </div>
  )
}
