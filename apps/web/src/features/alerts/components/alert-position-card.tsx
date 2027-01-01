import { LocationMap } from "@/components/map/location-map"
import { formatPosition } from "@/lib/format"
import type { AlertDetail } from "../alert-types"

/** Lokasi pelanggaran beserta lintasan kapal 24 jam sebelum alert dibuat. */
export function AlertPositionCard({ alert }: { alert: AlertDetail }) {
  const { pointCount } = alert.track.properties
  return (
    <section aria-label="Lokasi" className="flex min-w-0 flex-col overflow-hidden rounded-2xl border bg-card">
      <LocationMap lat={alert.lat} lng={alert.lng} severity={alert.severity} track={alert.track} className="h-72 rounded-none lg:h-96 lg:grow" />
      <p className="flex flex-wrap items-center gap-x-5 gap-y-1 border-t px-5 py-3 tabular-nums">
        <span className="font-semibold">{formatPosition(alert.lat, alert.lng)}</span>
        {alert.wppZone && <span className="text-jurisdiction">{alert.wppZone.zoneId}</span>}
        <span className="text-muted-foreground">{pointCount > 1 ? `Lintasan 24 jam, ${pointCount} titik AIS` : "Lintasan 24 jam tidak tersedia"}</span>
      </p>
    </section>
  )
}
