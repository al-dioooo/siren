import type { TimedTrack } from "@/components/map/track"

/** Konteks sebelum kejadian, sebagai bagian dari lamanya. */
const LEAD_IN = 0.25
/** Lama kejadian bila rule tidak mencatat awalnya. */
const DEFAULT_EVENT_MS = 2 * 3_600_000

/** Rentang putar ulang satu alert, atau null bila lintasannya tidak cukup. */
export function replayRange(track: TimedTrack | null, eventStartAt: string | null, createdAt: string): { from: number; to: number } | null {
  const first = track?.properties.timestamps?.[0]
  if (!track || track.geometry.coordinates.length < 2 || !first) return null
  const to = Date.parse(createdAt)
  const start = eventStartAt ? Date.parse(eventStartAt) : to - DEFAULT_EVENT_MS
  const from = Math.max(Date.parse(first), start - (to - start) * LEAD_IN)
  return from < to ? { from, to } : null
}
