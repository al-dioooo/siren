"use client"

import { Marker } from "react-map-gl/mapbox"
import type { Severity } from "@siren/shared/constants"
import { SeverityMark } from "@/components/shared/severity"
import { DispatchEcho } from "./dispatch-echo"
import { SirenMap } from "./siren-map"
import { trackAt, type TimedTrack } from "./track"
import { TrackLines } from "./track-lines"

export interface LocationMapProps {
  lat: number
  lng: number
  /** Kosong = posisi kapal biasa, bukan lokasi pelanggaran. */
  severity?: Severity
  track?: TimedTrack | null
}

/** Peta satu lokasi beserta lintasannya. */
export function LocationMapCanvas({ lat, lng, severity, track }: LocationMapProps) {
  return (
    <SirenMap start={{ center: [lng, lat], zoom: 7 }}>
      {track && track.geometry.coordinates.length > 1 && <TrackLines id="track" lines={trackAt(track, Number.POSITIVE_INFINITY).lines} />}
      <Marker longitude={lng} latitude={lat} anchor="center">
        <span className="relative grid size-8 place-items-center">
          <span className="pointer-events-none absolute size-36 animate-sonar rounded-full border-2 border-detection" />
          <DispatchEcho />
          <span className="absolute size-8 rounded-full border-2 border-primary-ink" />
          {severity ? <SeverityMark severity={severity} className="size-4" /> : <span className="size-2.5 rounded-full bg-foreground" />}
        </span>
      </Marker>
    </SirenMap>
  )
}
