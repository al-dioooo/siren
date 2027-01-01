"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import Map, { AttributionControl, Layer, NavigationControl, Popup, Source } from "react-map-gl/mapbox"
import type { Map as MapboxMap, MapMouseEvent } from "mapbox-gl"
import { MapPinOff } from "lucide-react"
import { cn } from "@/lib/utils"
import { MAPBOX_TOKEN, TERRITORY_SOURCES } from "./env"
import { DEFAULT_LAYERS, INDONESIA_BOUNDS, MAP_COLORS, WPP_LABEL_POINTS, type LayerVisibility } from "./theme"

export interface MapCamera {
  center: [number, number]
  zoom: number
}

export interface MapPadding {
  top: number
  bottom: number
  left: number
  right: number
}

const NO_PADDING: MapPadding = { top: 24, bottom: 24, left: 24, right: 24 }

/** Layer bawaan yang dipertahankan; sisanya (jalan, gedung, POI) disembunyikan. */
const KEPT_LAYERS: Record<string, true> = {
  land: true,
  water: true,
  "country-label": true,
  "water-point-label": true,
  "water-line-label": true,
}

const ZONE_LAYERS = ["mpa-fill", "wpp-hit"]
const LABEL_FONT = ["DIN Pro Medium", "Arial Unicode MS Regular"]

const ZONE_LABELS = {
  type: "FeatureCollection" as const,
  features: Object.entries(WPP_LABEL_POINTS).map(([id, coordinates]) => ({
    type: "Feature" as const,
    properties: { id: id.replace("WPP-", "") },
    geometry: { type: "Point" as const, coordinates },
  })),
}

function vesselIcon() {
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = 28
  const g = canvas.getContext("2d")!
  g.fillStyle = MAP_COLORS.vessel
  g.beginPath()
  g.moveTo(14, 2)
  g.lineTo(21, 25)
  g.lineTo(14, 20)
  g.lineTo(7, 25)
  g.fill()
  return g.getImageData(0, 0, 28, 28)
}

function applyTheme(map: MapboxMap) {
  for (const layer of map.getStyle()?.layers ?? []) {
    if (!KEPT_LAYERS[layer.id]) {
      map.setLayoutProperty(layer.id, "visibility", "none")
    } else if (layer.type === "symbol") {
      map.setPaintProperty(layer.id, "text-color", MAP_COLORS.label)
      map.setPaintProperty(layer.id, "text-halo-color", MAP_COLORS.halo)
    }
  }
  map.setPaintProperty("land", "background-color", MAP_COLORS.land)
  map.setPaintProperty("water", "fill-color", MAP_COLORS.water)
  if (!map.hasImage("vessel")) map.addImage("vessel", vesselIcon(), { pixelRatio: 2 })
}

/** Nama zona dari tileset: WPP NAMOBJ, MPA NAMAOBJ. */
function zoneName(event: MapMouseEvent): string | null {
  const zone = event.features?.find((f) => f.layer && ZONE_LAYERS.includes(f.layer.id))
  const name = zone?.properties?.NAMAOBJ ?? zone?.properties?.NAMOBJ
  return typeof name === "string" && name.length > 0 ? name : null
}

function visibility(on: boolean) {
  return { visibility: on ? ("visible" as const) : ("none" as const) }
}

/**
 * Peta dasar SIREN: laut dan darat netral, batimetri, dan batas WPP/EEZ/MPA. Isi peta
 * (marker, source, layer) diberikan lewat children dan baru dirender setelah siap.
 */
export function SirenMap({
  layers = DEFAULT_LAYERS,
  start,
  camera = null,
  padding = NO_PADDING,
  credit = "bottom-left",
  interactiveLayers = [],
  onClick,
  children,
}: {
  layers?: LayerVisibility
  /** Posisi awal; kosong = seluruh Indonesia. */
  start?: MapCamera
  /** Tujuan kamera; objek baru = peta bergerak, null = kembali ke seluruh Indonesia. */
  camera?: MapCamera | null
  padding?: MapPadding
  /** Sudut logo dan atribusi Mapbox; harus tetap terlihat. */
  credit?: "bottom-left" | "top-right"
  /** Layer tambahan yang muncul di event.features. */
  interactiveLayers?: string[]
  onClick?: (event: MapMouseEvent) => void
  children?: ReactNode
}) {
  const [map, setMap] = useState<MapboxMap | null>(null)
  const [hover, setHover] = useState<{ name: string; lng: number; lat: number } | null>(null)
  const shown = useRef(camera)

  useEffect(() => {
    if (!map || shown.current === camera) return
    shown.current = camera
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 900
    const easing = (t: number) => 1 - Math.pow(1 - t, 4)
    if (camera) map.easeTo({ ...camera, padding, duration, easing })
    else map.fitBounds(INDONESIA_BOUNDS, { padding, duration, easing })
  }, [map, camera, padding])

  if (!MAPBOX_TOKEN) {
    return (
      <div className="absolute inset-0 grid place-items-center bg-background p-6 text-center text-muted-foreground">
        <div className="max-w-xs">
          <MapPinOff className="mx-auto mb-2 size-5" aria-hidden="true" />
          Peta belum aktif. Isi NEXT_PUBLIC_MAPBOX_TOKEN dengan token publik (pk.) lalu muat ulang.
        </div>
      </div>
    )
  }

  const { wpp, eez, mpa } = TERRITORY_SOURCES
  return (
    <div className={cn("absolute inset-0 bg-background transition-opacity duration-300 *:opacity-0", map && "*:opacity-100")}>
      <Map
        mapboxAccessToken={MAPBOX_TOKEN}
        mapStyle="mapbox://styles/mapbox/dark-v11"
        projection="mercator"
        logoPosition={credit}
        attributionControl={false}
        dragRotate={false}
        pitchWithRotate={false}
        initialViewState={
          start
            ? { longitude: start.center[0], latitude: start.center[1], zoom: start.zoom }
            : { bounds: INDONESIA_BOUNDS, fitBoundsOptions: { padding } }
        }
        style={{ position: "absolute", inset: 0 }}
        interactiveLayerIds={[...interactiveLayers, ...ZONE_LAYERS]}
        onLoad={(e) => {
          applyTheme(e.target)
          setMap(e.target)
        }}
        onClick={onClick}
        onMouseMove={(e) => {
          const onFeature = e.features?.some((f) => f.layer && interactiveLayers.includes(f.layer.id))
          e.target.getCanvas().style.cursor = onFeature ? "pointer" : ""
          const name = onFeature ? null : zoneName(e)
          setHover(name ? { name, lng: e.lngLat.lng, lat: e.lngLat.lat } : null)
        }}
        onMouseOut={() => setHover(null)}
      >
        <AttributionControl compact position={credit} />
        <NavigationControl showCompass={false} position={credit} />
        {map && (
          <>
            <Source id="bathymetry" type="vector" url="mapbox://mapbox.mapbox-bathymetry-v2">
              <Layer
                id="depth"
                type="fill"
                source-layer="depth"
                beforeId="land-structure-polygon"
                filter={[">=", ["get", "min_depth"], MAP_COLORS.depth[0][0]]}
                paint={{
                  "fill-antialias": false,
                  "fill-color": ["step", ["get", "min_depth"], MAP_COLORS.water, ...MAP_COLORS.depth.flat()] as never,
                }}
              />
            </Source>
            {wpp.url && (
              <Source id="wpp" type="vector" url={wpp.url}>
                <Layer id="wpp-hit" type="fill" source-layer={wpp.layer} beforeId="water-line-label" layout={visibility(layers.wpp)} paint={{ "fill-opacity": 0 }} />
                <Layer
                  id="wpp-line"
                  type="line"
                  source-layer={wpp.layer}
                  beforeId="water-line-label"
                  layout={visibility(layers.wpp)}
                  paint={{
                    "line-color": MAP_COLORS.jurisdiction,
                    "line-opacity": 0.26,
                    "line-width": ["interpolate", ["linear"], ["zoom"], 4, 0.5, 7, 1.2],
                  }}
                />
              </Source>
            )}
            {mpa.url && (
              <Source id="mpa" type="vector" url={mpa.url}>
                <Layer
                  id="mpa-fill"
                  type="fill"
                  source-layer={mpa.layer}
                  beforeId="water-line-label"
                  layout={visibility(layers.mpa)}
                  paint={{
                    "fill-color": MAP_COLORS.jurisdiction,
                    "fill-antialias": false,
                    "fill-opacity": ["interpolate", ["linear"], ["zoom"], 4, 0.1, 7, 0.18],
                  }}
                />
              </Source>
            )}
            {eez.url && (
              <Source id="eez" type="vector" url={eez.url}>
                <Layer
                  id="eez-line"
                  type="line"
                  source-layer={eez.layer}
                  beforeId="water-line-label"
                  layout={visibility(layers.eez)}
                  // Pola dimulai dengan jeda: cincin kecil di sekitar pulau dan muara dari tileset habis sebelum garis pertamanya.
                  paint={{ "line-color": MAP_COLORS.jurisdiction, "line-width": 1.3, "line-opacity": 0.55, "line-dasharray": [0, 6, 9, 2, 1.5, 2] }}
                />
              </Source>
            )}
            {/* Poligon zona ikut menelusuri garis pantai; tepi daratan menutupinya sehingga hanya batas laut yang tampak. */}
            <Layer
              id="coast-mask"
              type="line"
              source="composite"
              source-layer="water"
              beforeId="water-line-label"
              paint={{ "line-color": MAP_COLORS.land, "line-width": ["interpolate", ["linear"], ["zoom"], 4, 3, 5.5, 2, 7, 1.6] }}
            />
            <Layer id="coast" type="line" source="composite" source-layer="water" beforeId="water-line-label" paint={{ "line-color": MAP_COLORS.coast, "line-width": 0.7 }} />
            <Source id="zone-labels" type="geojson" data={ZONE_LABELS}>
              <Layer
                id="zone-label"
                type="symbol"
                layout={{ ...visibility(layers.wpp), "text-field": ["get", "id"], "text-size": 12, "text-font": LABEL_FONT }}
                paint={{ "text-color": MAP_COLORS.jurisdiction, "text-opacity": 0.7, "text-halo-color": MAP_COLORS.halo, "text-halo-width": 1.2 }}
              />
            </Source>
            {children}
            {hover && (
              <Popup longitude={hover.lng} latitude={hover.lat} offset={12} closeButton={false} closeOnClick={false} className="pointer-events-none">
                <div className="rounded-md border bg-popover px-2.5 py-1.5 text-popover-foreground text-xs">{hover.name}</div>
              </Popup>
            )}
          </>
        )}
      </Map>
    </div>
  )
}
