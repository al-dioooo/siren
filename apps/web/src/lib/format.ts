const decimal = new Intl.NumberFormat("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/** Koordinat gaya peta laut: "4,30° LU, 108,40° BT". */
export function formatPosition(lat: number, lng: number): string {
  return `${decimal.format(Math.abs(lat))}° ${lat < 0 ? "LS" : "LU"}, ${decimal.format(Math.abs(lng))}° ${lng < 0 ? "BB" : "BT"}`
}

/** Nama kapal, atau MMSI bila tidak bernama. */
export function vesselLabel(vessel: { name: string | null; mmsi: string }): string {
  return vessel.name ?? `MMSI ${vessel.mmsi}`
}
