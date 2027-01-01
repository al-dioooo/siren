import { Layer, Source } from "react-map-gl/mapbox"
import { MAP_COLORS } from "./theme"

/** Lintasan kapal: garis utuh = posisi AIS, putus-putus merah = perkiraan selama AIS hilang. */
export function TrackLines({ id, lines }: { id: string; lines: GeoJSON.FeatureCollection<GeoJSON.LineString, { estimated: boolean }> }) {
  return (
    <Source id={id} type="geojson" data={lines}>
      <Layer id={`${id}-line`} type="line" filter={["!", ["get", "estimated"]]} layout={{ "line-cap": "round", "line-join": "round" }} paint={{ "line-color": MAP_COLORS.track, "line-width": 2 }} />
      <Layer id={`${id}-estimated`} type="line" filter={["get", "estimated"]} paint={{ "line-color": MAP_COLORS.severity.critical, "line-width": 2, "line-dasharray": [1.5, 1.5] }} />
    </Source>
  )
}
