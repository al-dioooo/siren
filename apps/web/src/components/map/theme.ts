import type { Severity, WppZoneId } from "@siren/shared/constants"

/**
 * Warna peta. Mapbox tidak membaca CSS variable, jadi nilai globals.css
 * dicerminkan di sini: satu-satunya tempat hex peta boleh ditulis.
 */
export const MAP_COLORS = {
  land: "#242428",
  /** Garis pantai tipis: beda terang darat dan laut saja terlalu kecil untuk dibaca sekilas. */
  coast: "#4a4a52",
  water: "#0e0e10",
  /** Warna per kedalaman minimum (meter), dangkal ke dalam. */
  depth: [[200, "#0c0c0e"], [1000, "#0a0a0b"], [3000, "#070708"]] as [number, string][],
  label: "#9a9aa3",
  halo: "rgba(8,8,9,0.9)",
  vessel: "#c2c2c9",
  track: "#ffffff",
  /** --jurisdiction */
  jurisdiction: "#56c2d6",
  /** --detection */
  detection: "#a78bfa",
  severity: { critical: "#ef4444", high: "#f97316", medium: "#eab308", low: "#60a5fa" } satisfies Record<Severity, string>,
}

export type LayerKey = "wpp" | "eez" | "mpa" | "vessels" | "heatmap" | "tracks"
export type LayerVisibility = Record<LayerKey, boolean>
export const DEFAULT_LAYERS: LayerVisibility = { wpp: true, eez: true, mpa: true, vessels: true, heatmap: false, tracks: true }

/** Kotak pandang awal: seluruh ZEE Indonesia. */
export const INDONESIA_BOUNDS: [[number, number], [number, number]] = [[95.2, -11.2], [140.8, 7.2]]

/** Titik label di laut untuk tiap WPP. */
export const WPP_LABEL_POINTS: Record<WppZoneId, [number, number]> = {
  "WPP-571": [98.3, 5.4], "WPP-572": [96.6, -4.4], "WPP-573": [107.6, -10.6], "WPP-711": [107.0, 1.9],
  "WPP-712": [109.0, -4.5], "WPP-713": [117.9, -5.0], "WPP-714": [128.6, -4.6], "WPP-715": [127.3, -0.9],
  "WPP-716": [124.2, 4.3], "WPP-717": [138.0, 0.6], "WPP-718": [136.6, -6.6],
}
