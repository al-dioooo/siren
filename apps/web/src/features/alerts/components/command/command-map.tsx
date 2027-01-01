"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { Layer, Marker, Popup, Source } from "react-map-gl/mapbox"
import type { MapMouseEvent } from "mapbox-gl"
import type { MapTimeRange } from "@siren/shared/constants"
import { DispatchEcho } from "@/components/map/dispatch-echo"
import { SirenMap, type MapCamera, type MapPadding } from "@/components/map/siren-map"
import { MAP_COLORS, type LayerVisibility } from "@/components/map/theme"
import { trackAt, type TimedTrack } from "@/components/map/track"
import { TrackLines } from "@/components/map/track-lines"
import { SeverityLabel, SeverityMark } from "@/components/shared"
import { Button } from "@/components/ui/button"
import { vesselLabel } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { AlertSummary } from "../../alert-types"
import { useFleet, useLivePings, useVesselTrack, type FleetVessel } from "../../hooks/use-command-data"

const RING_MILES = [50, 100, 200]

/** Cincin jarak geografis; 60 mil laut = 1 derajat lintang. */
function rangeRings([lng, lat]: [number, number]) {
  const stretch = 1 / Math.cos((lat * Math.PI) / 180)
  return {
    type: "FeatureCollection" as const,
    features: RING_MILES.map((miles) => ({
      type: "Feature" as const,
      properties: { label: `${miles} mil` },
      geometry: {
        type: "LineString" as const,
        coordinates: Array.from({ length: 73 }, (_, i) => {
          const angle = (i * 5 * Math.PI) / 180
          return [lng + Math.sin(angle) * (miles / 60) * stretch, lat + Math.cos(angle) * (miles / 60)]
        }),
      },
    })),
  }
}

export default function CommandMap({
  alerts,
  selected,
  track,
  time,
  hoveredId,
  onSelect,
  onHover,
  layers,
  range,
  scope,
  camera,
  padding,
}: {
  alerts: AlertSummary[]
  selected: AlertSummary | null
  track: TimedTrack | null
  /** Waktu putar ulang; null = sekarang. */
  time: number | null
  hoveredId: string | null
  onSelect: (id: string) => void
  onHover: (id: string | null) => void
  layers: LayerVisibility
  range: MapTimeRange
  scope: "mine" | "all"
  camera: MapCamera | null
  padding: MapPadding
}) {
  const fleet = useFleet(range, scope)
  const pings = useLivePings()
  const [vessel, setVessel] = useState<(FleetVessel & { lng: number; lat: number }) | null>(null)

  const vesselTrack = useVesselTrack(vessel?.vesselId ?? null, range)

  const replay = track && track.geometry.coordinates.length > 1 ? trackAt(track, time ?? Number.POSITIVE_INFINITY) : null
  const selectedPosition: [number, number] | null = selected ? (time !== null && replay ? replay.position : [selected.lng, selected.lat]) : null

  const pickVessel = (event: MapMouseEvent) => {
    const feature = event.features?.find((f) => f.layer?.id === "fleet-icon")
    if (!feature) {
      setVessel(null)
      return
    }
    const [lng, lat] = (feature.geometry as GeoJSON.Point).coordinates
    setVessel({ ...(feature.properties as FleetVessel), lng, lat })
  }

  return (
    <SirenMap layers={layers} camera={camera} padding={padding} interactiveLayers={["fleet-icon"]} onClick={pickVessel}>
      {selectedPosition && (
        <Source id="rings" type="geojson" data={rangeRings(selectedPosition)}>
          <Layer id="rings-line" type="line" paint={{ "line-color": MAP_COLORS.detection, "line-opacity": 0.45, "line-width": 1 }} />
          <Layer
            id="rings-label"
            type="symbol"
            minzoom={4.8}
            layout={{ "symbol-placement": "line", "symbol-spacing": 600, "text-field": ["get", "label"], "text-size": 11, "text-font": ["DIN Pro Medium", "Arial Unicode MS Regular"] }}
            paint={{ "text-color": MAP_COLORS.detection, "text-halo-color": MAP_COLORS.halo, "text-halo-width": 2 }}
          />
        </Source>
      )}
      {replay && layers.tracks && <TrackLines id="track" lines={replay.lines} />}
      {vesselTrack && vesselTrack.geometry.coordinates.length > 1 && layers.tracks && <TrackLines id="vessel-track" lines={trackAt(vesselTrack, Number.POSITIVE_INFINITY).lines} />}
      {fleet && (
        <Source id="fleet" type="geojson" data={fleet}>
          <Layer
            id="fleet-heat"
            type="heatmap"
            layout={{ visibility: layers.heatmap ? "visible" : "none" }}
            paint={{ "heatmap-radius": 34, "heatmap-opacity": 0.55, "heatmap-color": ["interpolate", ["linear"], ["heatmap-density"], 0, "rgba(0,0,0,0)", 1, MAP_COLORS.track] }}
          />
          {/* Armada hanya punya posisi terakhir, jadi diredupkan saat putar ulang. */}
          <Layer
            id="fleet-icon"
            type="symbol"
            layout={{
              visibility: layers.vessels ? "visible" : "none",
              "icon-image": "vessel",
              "icon-rotate": ["coalesce", ["get", "cog"], 0],
              "icon-rotation-alignment": "map",
              "icon-allow-overlap": true,
              "icon-size": ["interpolate", ["linear"], ["zoom"], 3, 0.6, 7, 1.1],
            }}
            paint={{ "icon-opacity": time === null ? 1 : 0.35 }}
          />
        </Source>
      )}

      {alerts.map((alert) => {
        const active = alert.id === selected?.id
        const lifted = alert.id === hoveredId
        const created = Date.parse(alert.createdAt)
        const started = alert.eventStartAt ? Date.parse(alert.eventStartAt) : created
        if (time !== null && !active && time < started) return null
        const forming = time !== null && time < created
        const [lng, lat] = active && selectedPosition ? selectedPosition : [alert.lng, alert.lat]
        return (
          <Marker key={alert.id} longitude={lng} latitude={lat} anchor="center" style={{ zIndex: active ? 3 : lifted ? 2 : 1 }}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onSelect(alert.id)
              }}
              onMouseEnter={() => onHover(alert.id)}
              onMouseLeave={() => onHover(null)}
              aria-label={`Pilih alert ${vesselLabel(alert.vessel)}`}
              aria-pressed={active}
              className="relative grid size-8 cursor-pointer place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:size-11"
            >
              {active && !forming && (
                <span className="contents">
                  <span className="pointer-events-none absolute size-64 animate-sonar rounded-full border-2 border-detection" />
                  <span className="pointer-events-none absolute size-64 animate-sonar rounded-full border-2 border-detection [animation-delay:350ms]" />
                </span>
              )}
              <DispatchEcho alertId={alert.id} />
              {lifted && !active && <span className="pointer-events-none absolute size-18 animate-sonar rounded-full border-2 border-detection" />}
              {/* Terangkat bersama barisnya di sumbu waktu. */}
              <span className={cn("grid place-items-center transition-transform duration-180 ease-(--ease-out-expo)", lifted && "-translate-y-0.5 scale-130")}>
                {active && <span className={cn("absolute size-8 rounded-full border-2 border-primary-ink", forming && "border-dashed")} />}
                <SeverityMark severity={alert.severity} className={cn(active ? "size-4" : "size-3.5", forming && "opacity-55")} />
              </span>
            </button>
          </Marker>
        )
      })}

      {pings.map((ping) => (
        <Marker key={ping.key} longitude={ping.lng} latitude={ping.lat} anchor="center" className="pointer-events-none">
          <span className="grid place-items-center">
            <span className="absolute size-64 animate-sonar rounded-full border-2 border-detection" />
            <span className="absolute size-64 animate-sonar rounded-full border-2 border-detection [animation-delay:350ms]" />
          </span>
        </Marker>
      ))}

      {vessel && (
        <Popup longitude={vessel.lng} latitude={vessel.lat} offset={12} closeButton={false} onClose={() => setVessel(null)} maxWidth="none">
          <div className="w-60 rounded-xl border bg-popover p-3 text-popover-foreground text-sm">
            <div className="flex items-baseline justify-between gap-2">
              <span className="truncate font-semibold">{vessel.name ?? "Kapal tanpa nama"}</span>
              {vessel.severity && <SeverityLabel severity={vessel.severity} className="text-xs" />}
            </div>
            <p className="mb-3 text-muted-foreground text-xs tabular-nums">
              MMSI {vessel.mmsi}
              {vessel.flag && `, ${vessel.flag}`}
            </p>
            <Button size="sm" variant="outline" className="w-full" render={<Link href={`/dashboard/vessels/${encodeURIComponent(vessel.vesselId)}`} />}>
              <ArrowUpRight aria-hidden="true" />
              Buka profil kapal
            </Button>
          </div>
        </Popup>
      )}
    </SirenMap>
  )
}
