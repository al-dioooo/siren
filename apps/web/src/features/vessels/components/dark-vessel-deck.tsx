import Image from "next/image"
import Link from "next/link"
import type { CSSProperties } from "react"
import { MapPin, Radio } from "lucide-react"
import { MAPBOX_TOKEN } from "@/components/map/env"
import { EmptyState, Panel } from "@/components/shared"
import { Skeleton } from "@/components/ui/skeleton"
import { formatPosition, vesselLabel } from "@/lib/format"
import { formatClock, formatDay } from "@/lib/relative-time"
import { cn } from "@/lib/utils"
import type { DarkVessel } from "../vessel-types"

const HOUR_MS = 3_600_000
const DAY_MS = 24 * HOUR_MS
const WIB_OFFSET_MS = 7 * HOUR_MS

/** Cukup jauh supaya garis pantai terdekat ikut terlihat. */
const THUMB = { width: 120, height: 72, zoom: 3.2 }

/** Kepala sumbu dan semua baris memakai kolom yang sama supaya batang tepat di bawah tanggalnya. */
const COLUMNS = cn(
  "px-4 lg:grid lg:grid-cols-[15rem_8.5rem_minmax(0,1fr)] lg:gap-x-5 lg:px-5",
  MAPBOX_TOKEN && "xl:grid-cols-[7.5rem_15rem_8.5rem_minmax(0,1fr)]",
)

interface Axis {
  /** Posisi waktu dalam persen, dijepit ke tepi sumbu. */
  at: (ms: number) => number
  /** Tengah malam WIB di dalam rentang. */
  midnights: number[]
}

function createAxis(now: number, days: number): Axis {
  const span = days * DAY_MS
  const from = now - span
  const first = Math.ceil((from + WIB_OFFSET_MS) / DAY_MS) * DAY_MS - WIB_OFFSET_MS
  return {
    at: (ms) => Math.min(100, Math.max(0, ((ms - from) / span) * 100)),
    midnights: Array.from({ length: days }, (_, i) => first + i * DAY_MS),
  }
}

/** "26 jam 24 menit". Tetap dalam jam, satuan ambang batasnya. */
function gapDuration(ms: number): string {
  const minutes = Math.round(ms / 60_000)
  const rest = minutes % 60
  return `${Math.floor(minutes / 60)} jam${rest ? ` ${rest} menit` : ""}`
}

/**
 * Daftar kapal gelap pada satu sumbu waktu, sebahasa dengan sumbu di Command:
 * batang membentang dari sinyal terakhir sampai sinyal kembali.
 */
export function DarkVesselDeck({ darkVessels, windowDays, now }: { darkVessels: DarkVessel[]; windowDays: number; /** Waktu server saat data diambil, ujung kanan sumbu. */ now: number }) {
  if (darkVessels.length === 0) {
    return (
      <Panel>
        <EmptyState icon={Radio} title="Tidak ada kapal gelap" description={`Semua kapal terpantau tetap mengirim sinyal AIS dalam ${windowDays} hari terakhir.`} />
      </Panel>
    )
  }

  const axis = createAxis(now, windowDays)
  return (
    <>
      {/* clip, bukan hidden: kepala sumbu harus bisa menempel saat daftar digulir. */}
      <Panel flush className="overflow-clip">
        <div aria-hidden="true" className={cn("sticky top-14 z-10 bg-card text-muted-foreground text-xs lg:items-end", COLUMNS)}>
          {MAPBOX_TOKEN && <span className="pb-2 max-xl:hidden">Posisi terakhir</span>}
          <span className="pb-2 max-lg:hidden">Kapal</span>
          <span className="pb-2 max-lg:hidden">Lama gelap</span>
          <div className="relative h-9">
            <AxisLines axis={axis} className="top-3 bottom-0" />
            {/* Hari ini tidak diberi label: tempatnya dipakai "Kini". */}
            {axis.midnights.slice(0, -1).map((ms, i) => (
              <span key={ms} className={cn("absolute top-3 pl-1 whitespace-nowrap sm:pl-1.5 tabular-nums", i % 2 === 1 && "max-sm:hidden")} style={{ left: `${axis.at(ms)}%` }}>
                {formatDay(ms)}
              </span>
            ))}
            <span className="absolute top-3 right-2 font-semibold text-foreground">Kini</span>
          </div>
        </div>
        <ul>
          {darkVessels.map((item) => (
            <DarkVesselRow key={item.vessel.id} item={item} axis={axis} />
          ))}
        </ul>
      </Panel>
      {MAPBOX_TOKEN && (
        <p className="mt-2 text-muted-foreground text-xs max-xl:hidden">
          Peta © <a href="https://www.mapbox.com/about/maps/" className="underline underline-offset-4 hover:text-foreground">Mapbox</a>,{" "}
          © <a href="https://www.openstreetmap.org/copyright" className="underline underline-offset-4 hover:text-foreground">OpenStreetMap</a>
        </p>
      )}
    </>
  )
}

function DarkVesselRow({ item, axis }: { item: DarkVessel; axis: Axis }) {
  const { vessel, lastKnownPosition } = item
  const lost = Date.parse(item.lastSeenAt)
  const resumed = Date.parse(item.resumeAt)
  const start = axis.at(lost)
  const end = axis.at(resumed)
  const sameDay = formatDay(lost) === formatDay(resumed)
  return (
    <li className={cn("group relative border-t py-3 hover:bg-accent lg:items-stretch lg:py-0", COLUMNS)}>
      {MAPBOX_TOKEN && (
        // Posisi sudah ditulis sebagai teks, jadi peta ini dekoratif. Kontras dinaikkan supaya garis pantainya terbaca di ukuran sekecil ini.
        <div aria-hidden="true" className="relative isolate my-3 self-center overflow-hidden rounded-md border max-xl:hidden">
          <Image
            src={staticMapUrl(MAPBOX_TOKEN, lastKnownPosition.lat, lastKnownPosition.lng)}
            alt=""
            width={THUMB.width}
            height={THUMB.height}
            unoptimized
            className="brightness-220 contrast-160 grayscale"
          />
          {/* Ujung pin lucide ada di 92% tingginya; peta berpusat di posisi kapal. */}
          <MapPin className="absolute top-1/2 left-1/2 size-5 -translate-x-1/2 -translate-y-[92%] fill-severity-critical text-foreground" />
        </div>
      )}
      <div className="flex items-start justify-between gap-4 lg:contents">
        <div className="min-w-0 lg:self-center lg:py-3">
          <Link
            href={`/dashboard/vessels/${vessel.id}`}
            // z-1: sumbu waktu di kolom lain berposisi relative dan muncul setelah tautan ini.
            className="block truncate font-semibold outline-none after:absolute after:inset-0 after:z-1 focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset"
          >
            {vesselLabel(vessel)}
          </Link>
          <p className="text-muted-foreground tabular-nums">{[vessel.name && `MMSI ${vessel.mmsi}`, vessel.flag, vessel.vesselType].filter(Boolean).join(", ")}</p>
          <p className="text-muted-foreground tabular-nums">{formatPosition(lastKnownPosition.lat, lastKnownPosition.lng)}</p>
        </div>
        <p className="shrink-0 font-semibold tabular-nums lg:self-center">
          <span className="sr-only">Gelap selama </span>
          {gapDuration(resumed - lost)}
        </p>
      </div>
      <div className="relative mt-3 lg:mt-0 lg:flex lg:flex-col lg:justify-center" style={{ "--start": `${start}%`, "--end": `${100 - end}%` } as CSSProperties}>
        <AxisLines axis={axis} className="top-0 h-4 lg:h-full" />
        <div aria-hidden="true" className="relative h-4 lg:mt-5">
          {/* Tepi kiri rata bila sinyal hilang sebelum sumbu dimulai. */}
          <span className={cn("absolute right-(--end) left-(--start) top-1/2 h-2.5 min-w-1 -translate-y-1/2 rounded-full bg-detection", start === 0 && "rounded-l-none")} />
        </div>
        {/* Di layar lebar keterangan waktu menempel pada batang, ke sisi yang masih lapang. */}
        <p className={cn("relative mt-1 flex h-4 text-muted-foreground text-xs tabular-nums", start < 50 ? "lg:pl-(--start)" : "lg:justify-end lg:pr-(--end)")}>
          <span className="whitespace-nowrap bg-card group-hover:bg-accent">
            <time dateTime={item.lastSeenAt}>{formatDay(lost)} {formatClock(lost)}</time> sampai <time dateTime={item.resumeAt}>{!sameDay && formatDay(resumed)} {formatClock(resumed)}</time> WIB
          </span>
        </p>
      </div>
    </li>
  )
}

/** Garis tengah malam, ditutup garis "kini" di ujung kanan. */
function AxisLines({ axis, className }: { axis: Axis; className: string }) {
  return (
    <div aria-hidden="true" className={cn("pointer-events-none absolute inset-x-0", className)}>
      {axis.midnights.map((ms) => (
        <span key={ms} className="absolute inset-y-0 w-px bg-border" style={{ left: `${axis.at(ms)}%` }} />
      ))}
      <span className="absolute inset-y-0 right-0 w-0.5 bg-primary-ink" />
    </div>
  )
}

/** Mapbox Static Images: satu gambar per baris, tanpa WebGL. Atribusi ditulis di bawah daftar. */
function staticMapUrl(token: string, lat: number, lng: number): string {
  const center = `${lng.toFixed(4)},${lat.toFixed(4)}`
  return `https://api.mapbox.com/styles/v1/mapbox/dark-v11/static/${center},${THUMB.zoom},0/${THUMB.width}x${THUMB.height}@2x?access_token=${token}&attribution=false&logo=false`
}

/** Kerangka daftar, setinggi baris aslinya. */
export function DarkVesselSkeleton() {
  return (
    <div className="space-y-3 rounded-2xl border bg-card p-5" role="status" aria-label="Memuat dark vessels">
      <Skeleton className="h-4 w-full" />
      {Array.from({ length: 5 }, (_, i) => (
        <Skeleton key={i} className="h-20 w-full" />
      ))}
    </div>
  )
}
