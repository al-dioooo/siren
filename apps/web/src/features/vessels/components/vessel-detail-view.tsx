import { MapPinOff } from "lucide-react"
import { LocationMap } from "@/components/map/location-map"
import type { TimedTrack } from "@/components/map/track"
import { EmptyState, Facts, Page, Panel } from "@/components/shared"
import { Skeleton } from "@/components/ui/skeleton"
import { formatPosition, vesselLabel } from "@/lib/format"
import { formatDateTime, relativeTime } from "@/lib/relative-time"
import type { VesselDetail } from "../vessel-types"
import { VesselAlerts } from "./vessel-alerts"

const BACK = { href: "/dashboard/vessels", label: "Vessels" }
const GRID = "grid gap-4 lg:grid-cols-[minmax(0,1fr)_23rem] lg:grid-rows-[auto_1fr]"
const MAP_HEIGHT = "h-72 md:h-96 short:md:h-80"

const count = new Intl.NumberFormat("id-ID")
const speed = new Intl.NumberFormat("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 })

/** Profil kapal: di mana sekarang, siapa, dan apa saja yang pernah terdeteksi. */
export function VesselDetailView({ vessel, track }: { vessel: VesselDetail; /** Null bila lintasan gagal dimuat. */ track: TimedTrack | null }) {
  const { lastPosition, licensedWpp } = vessel
  return (
    <Page back={BACK} title={vesselLabel(vessel)}>
      <div className={GRID}>
        {lastPosition ? (
          <Panel title="Lintasan 7 hari" flush actions={<TrackNote track={track} />}>
            <LocationMap lat={lastPosition.lat} lng={lastPosition.lng} track={track} className={`rounded-none ${MAP_HEIGHT}`} />
          </Panel>
        ) : (
          <Panel>
            <EmptyState icon={MapPinOff} title="Belum ada posisi" description="Kapal ini terdaftar, tetapi sinyal AIS-nya belum pernah diterima. Peta dan lintasan muncul setelah posisi pertama masuk." />
          </Panel>
        )}

        <div className="space-y-4 lg:row-span-2">
          {lastPosition && (
            <Panel title="Posisi terakhir">
              <Facts
                items={[
                  ["Terlihat", relativeTime(lastPosition.timestamp)],
                  ["Waktu", formatDateTime(lastPosition.timestamp)],
                  ["Posisi", formatPosition(lastPosition.lat, lastPosition.lng)],
                  ["Kecepatan", lastPosition.sog === null ? null : `${speed.format(lastPosition.sog)} knot`],
                  ["Titik posisi tercatat", count.format(vessel.positionCount)],
                ]}
              />
            </Panel>
          )}
          <Panel title="Identitas">
            <Facts
              items={[
                ["MMSI", vessel.mmsi],
                ["IMO", vessel.imo],
                ["Bendera", vessel.flag],
                ["Tipe", vessel.vesselType],
                [
                  "Izin WPP",
                  licensedWpp && (
                    <>
                      <span className="text-jurisdiction">{licensedWpp.zoneId}</span>
                      {licensedWpp.name !== licensedWpp.zoneId && <span className="block font-normal text-muted-foreground">{licensedWpp.name}</span>}
                    </>
                  ),
                ],
              ]}
            />
          </Panel>
        </div>

        <VesselAlerts alerts={vessel.alerts} />
      </div>
    </Page>
  )
}

function TrackNote({ track }: { track: TimedTrack | null }) {
  if (!track) return <p className="text-destructive-foreground">Lintasan gagal dimuat</p>
  if (track.geometry.coordinates.length < 2) return <p className="text-muted-foreground">Belum cukup posisi untuk membentuk lintasan</p>
  return <p className="text-muted-foreground tabular-nums">{count.format(track.geometry.coordinates.length)} titik</p>
}

/** Kerangka profil kapal, sama bentuk dengan isinya. */
export function VesselDetailSkeleton() {
  return (
    <Page back={BACK} title={<Skeleton className="h-7 w-52" />}>
      <div className={GRID} role="status" aria-label="Memuat kapal">
        <Skeleton className={`rounded-2xl ${MAP_HEIGHT}`} />
        <div className="space-y-4 lg:row-span-2">
          <Skeleton className="h-60 rounded-2xl" />
          <Skeleton className="h-60 rounded-2xl" />
        </div>
        <Skeleton className="h-48 rounded-2xl" />
      </div>
    </Page>
  )
}
