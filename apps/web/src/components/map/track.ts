import { RULE_THRESHOLDS } from "@siren/shared/constants"

export interface TimedTrack extends GeoJSON.Feature<GeoJSON.LineString> {
  /** Sejajar dengan geometry.coordinates. API lama tidak mengirimnya untuk lintasan kapal: jedanya lalu tidak bisa ditandai. */
  properties: { pointCount: number; timestamps?: string[] }
}

type Point = [number, number]
const GAP_MS = RULE_THRESHOLDS.AIS_GAP_HOURS * 3_600_000

/**
 * Posisi kapal dan lintasan yang sudah ditempuh pada satu waktu. Jeda antar-titik
 * di atas ambang AIS gap digambar sebagai ruas perkiraan.
 */
export function trackAt(track: TimedTrack, time: number) {
  const points = track.geometry.coordinates as Point[]
  const times = track.properties.timestamps ?? []
  const solid: Point[][] = [[points[0]]]
  const estimated: Point[][] = []
  let position = points[0]
  let dark = false

  for (let i = 1; i < points.length; i++) {
    const start = Date.parse(times[i - 1])
    const end = Date.parse(times[i])
    if (start >= time) break
    const gap = end - start > GAP_MS
    const progress = Math.min(1, (time - start) / (end - start || 1))
    const [a, b] = [points[i - 1], points[i]]
    position = [a[0] + (b[0] - a[0]) * progress, a[1] + (b[1] - a[1]) * progress]
    dark = gap && progress < 1
    if (gap) {
      estimated.push([a, position])
      solid.push([position])
    } else {
      solid[solid.length - 1].push(position)
    }
  }

  const line = (coordinates: Point[], isEstimate: boolean) => ({
    type: "Feature" as const,
    properties: { estimated: isEstimate },
    geometry: { type: "LineString" as const, coordinates },
  })
  return {
    position,
    dark,
    lines: {
      type: "FeatureCollection" as const,
      features: [...solid.filter((l) => l.length > 1).map((l) => line(l, false)), ...estimated.map((l) => line(l, true))],
    },
  }
}
