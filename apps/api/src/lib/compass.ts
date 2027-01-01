/**
 * Arah kompas (0 = utara, 90 = timur, searah jarum jam) dari sebuah perpindahan.
 * COG di AIS dan rotasi ikon peta memakai konvensi ini, bukan sudut matematika.
 */
export function compassBearing(deltaLng: number, deltaLat: number): number {
  return Math.round((Math.atan2(deltaLng, deltaLat) * 180) / Math.PI + 360) % 360;
}
