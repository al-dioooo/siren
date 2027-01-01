/**
 * Satu kejadian AIS gap fiktif di Laut Arafura untuk demo di halaman depan.
 * Waktu dalam menit sejak 18.00 WIB; posisi dalam koordinat public/landing/chart.svg
 * (1600 × 900, Mercator, 1 mil laut = 2,72 satuan).
 */
export const CHART = { width: 1600, height: 900, unitsPerMile: 2.721 } as const

const SCENE_START = Date.UTC(2026, 0, 5, 11)
export const SCENE_MINUTES = 870
export const LAST_SIGNAL = 290
export const SIGNAL_BACK = 810
export const ALERT_AT = 826

type Waypoint = readonly [minute: number, x: number, y: number]

export interface SceneVessel {
  name: string
  waypoints: readonly Waypoint[]
  /** Menit saat posisi AIS diterima. */
  reports: readonly number[]
}

/** Jeda antarlaporan dibuat tidak rata seperti AIS sungguhan, tetapi selalu sama di server dan client. */
function reportTimes(seed: number, silent?: readonly [number, number]): number[] {
  const times: number[] = []
  for (let minute = seed, i = seed; minute <= SCENE_MINUTES; i += 1) {
    if (!silent || minute < silent[0] || minute > silent[1]) times.push(minute)
    minute += 8 + ((i * 7 + seed * 5) % 9)
  }
  return silent ? [...times, ...silent].sort((a, b) => a - b) : times
}

export const TARGET: SceneVessel = {
  name: "KM Contoh 07",
  waypoints: [
    [0, 812, 660],
    [110, 838, 612],
    [LAST_SIGNAL, 880, 523],
    [SIGNAL_BACK, 1010, 328],
    [SCENE_MINUTES, 1022, 302],
  ],
  reports: reportTimes(3, [LAST_SIGNAL, SIGNAL_BACK]),
}

/** Kapal lain di sekitar yang tidak pernah berhenti mengirim posisi. */
export const NEIGHBOURS: readonly SceneVessel[] = [
  { name: "KM Contoh 02", waypoints: [[0, 1390, 560], [380, 1300, 610], [870, 1180, 590]], reports: reportTimes(1) },
  { name: "KM Contoh 11", waypoints: [[0, 760, 250], [420, 830, 190], [870, 900, 110]], reports: reportTimes(5) },
  { name: "KM Contoh 15", waypoints: [[0, 1120, 130], [300, 1100, 200], [620, 1150, 240], [870, 1130, 180]], reports: reportTimes(6) },
]

export function positionAt(vessel: SceneVessel, minute: number): { x: number; y: number; heading: number } {
  const { waypoints } = vessel
  const i = Math.max(1, waypoints.findIndex(([at]) => at >= minute))
  const [t0, x0, y0] = waypoints[i - 1]!
  const [t1, x1, y1] = waypoints[i]!
  const progress = (minute - t0) / (t1 - t0)
  return {
    x: x0 + (x1 - x0) * progress,
    y: y0 + (y1 - y0) * progress,
    heading: (Math.atan2(x1 - x0, y0 - y1) * 180) / Math.PI,
  }
}

/** Lintasan antara dua waktu sebagai path SVG; kosong bila belum dimulai. */
export function trackPath(vessel: SceneVessel, from: number, to: number): string {
  if (to <= from) return ""
  const between = vessel.waypoints.filter(([at]) => at > from && at < to).map(([, x, y]) => ({ x, y }))
  return [positionAt(vessel, from), ...between, positionAt(vessel, to)].map(({ x, y }, i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("")
}

export function sceneTime(minute: number): number {
  return SCENE_START + minute * 60_000
}

/** "3 jam 12 menit". */
export function duration(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const rest = Math.floor(minutes % 60)
  return [hours && `${hours} jam`, (rest || !hours) && `${rest} menit`].filter(Boolean).join(" ")
}
