/** Env Mapbox: token publik dan tileset WPP/EEZ/MPA. Dibaca literal supaya Next.js menginline-nya. */

function usable(value: string | undefined): string | null {
  return value && !value.includes("<") && !value.includes("your-") && value !== "todo" ? value : null
}

const token = usable(process.env.NEXT_PUBLIC_MAPBOX_TOKEN)

/** Null bila token kosong atau bukan token publik (pk.). */
export const MAPBOX_TOKEN = token?.startsWith("pk.") ? token : null

export const TERRITORY_SOURCES = {
  wpp: { url: usable(process.env.NEXT_PUBLIC_MAPBOX_TILESET_WPP), layer: process.env.NEXT_PUBLIC_MAPBOX_WPP_SOURCE_LAYER ?? "wpp_zones" },
  eez: { url: usable(process.env.NEXT_PUBLIC_MAPBOX_TILESET_EEZ), layer: process.env.NEXT_PUBLIC_MAPBOX_EEZ_SOURCE_LAYER ?? "eez" },
  mpa: { url: usable(process.env.NEXT_PUBLIC_MAPBOX_TILESET_MPA), layer: process.env.NEXT_PUBLIC_MAPBOX_MPA_SOURCE_LAYER ?? "mpa" },
} as const
