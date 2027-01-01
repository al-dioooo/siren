"use client"

import { useEffect, useRef } from "react"
import { MAP_TIME_RANGE_HOURS, type MapTimeRange } from "@siren/shared/constants"
import { AgencyTag, SeverityMark } from "@/components/shared"
import { vesselLabel } from "@/lib/format"
import { formatClock, formatDay } from "@/lib/relative-time"
import { cn } from "@/lib/utils"
import type { AlertSummary } from "../../alert-types"

const HOUR_MS = 3_600_000
const WIB_OFFSET_MS = 7 * HOUR_MS
const TICK_HOURS: Record<MapTimeRange, number> = { "24h": 3, "48h": 6, "7d": 24 }
/** Sisi kanan dibiarkan kosong untuk label "Kini". */
const TICK_CLEARANCE = 0.94
const TICK_CLEARANCE_NARROW = 0.75

/** Batang pada sumbu waktu memakai warna severity; kelas ditulis utuh supaya terbaca Tailwind. */
const BAR_CLASS = {
  critical: "bg-severity-critical",
  high: "bg-severity-high",
  medium: "bg-severity-medium",
  low: "bg-severity-low",
} as const

/** Gulir daftar sampai baris alert ini terlihat. Bukan scrollIntoView: itu ikut menggulir halaman menjauh dari peta di ponsel. */
function reveal(list: HTMLUListElement | null, id: string | null) {
  const row = id && list?.querySelector<HTMLElement>(`[data-alert="${CSS.escape(id)}"]`)
  // Baris di bawah kursor tidak boleh bergeser meski hanya terlihat sebagian.
  if (!list || !row || row.matches(":hover")) return
  const bottom = row.offsetTop + row.offsetHeight
  if (row.offsetTop < list.scrollTop) list.scrollTop = row.offsetTop
  else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight
}

/**
 * Daftar alert sekaligus sumbu waktu. Batang = lamanya kejadian, bentuk severity
 * = saat alert dibuat. Geser sumbu untuk memutar mundur peta.
 */
export function TimeDeck({
  rows,
  selectedId,
  hoveredId,
  range,
  now,
  time,
  showAgency,
  onTime,
  onSelect,
  onHover,
}: {
  rows: AlertSummary[]
  selectedId: string | null
  hoveredId: string | null
  range: MapTimeRange
  now: number
  time: number | null
  showAgency: boolean
  onTime: (time: number | null) => void
  onSelect: (id: string) => void
  onHover: (id: string | null) => void
}) {
  const list = useRef<HTMLUListElement>(null)
  const span = MAP_TIME_RANGE_HOURS[range] * HOUR_MS
  const from = now - span
  const at = (ms: number) => `${Math.min(100, Math.max(0, ((ms - from) / span) * 100))}%`

  const tickMs = TICK_HOURS[range] * HOUR_MS
  const firstTick = Math.ceil((from + WIB_OFFSET_MS) / tickMs) * tickMs - WIB_OFFSET_MS
  const ticks = Array.from({ length: Math.ceil(span / tickMs) }, (_, i) => firstTick + i * tickMs).filter((t) => (t - from) / span < TICK_CLEARANCE)

  // Dua efek terpisah: kursor yang meninggalkan daftar tidak boleh menggulirnya kembali ke baris terpilih.
  useEffect(() => reveal(list.current, selectedId), [selectedId])
  useEffect(() => reveal(list.current, hoveredId), [hoveredId])

  return (
    <div className="relative">
      <div className="relative mr-4 ml-40 h-6 text-muted-foreground text-xs sm:ml-52">
        {ticks.map((t, i) => (
          <span key={t} className={cn("absolute top-0.5 -translate-x-1/2 whitespace-nowrap tabular-nums", (i % 2 === 1 || (t - from) / span > TICK_CLEARANCE_NARROW) && "max-sm:hidden")} style={{ left: at(t) }}>
            {range === "7d" ? formatDay(t) : formatClock(t)}
          </span>
        ))}
        <span className="absolute top-0.5 right-3 font-semibold text-foreground">Kini</span>
        <input
          type="range"
          aria-label="Waktu putar ulang"
          aria-valuetext={time === null ? "Sekarang" : `${formatDay(time)}, ${formatClock(time)} WIB`}
          min={from}
          max={now}
          step={60_000}
          value={time ?? now}
          onChange={(e) => {
            const next = Number(e.target.value)
            onTime(next >= now - 60_000 ? null : next)
          }}
          className="scrub absolute inset-0 z-10 h-6 w-full touch-none rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>

      {/* relative: teks sr-only berposisi absolut, tanpa ini ikut memanjangkan halaman. */}
      <ul ref={list} className="relative max-h-58 overflow-y-auto short:max-h-44">
        {rows.map((alert) => {
          const active = alert.id === selectedId
          const lifted = alert.id === hoveredId
          const created = Date.parse(alert.createdAt)
          const started = alert.eventStartAt ? Date.parse(alert.eventStartAt) : created
          return (
            <li key={alert.id}>
              <button
                type="button"
                aria-pressed={active}
                data-alert={alert.id}
                onClick={() => onSelect(alert.id)}
                onMouseEnter={() => onHover(alert.id)}
                onMouseLeave={() => onHover(null)}
                className={cn(
                  "flex h-6.5 w-full cursor-pointer items-center rounded-md text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset pointer-coarse:h-11",
                  active ? "bg-secondary" : lifted && "bg-accent",
                )}
              >
                <span className="flex w-40 shrink-0 items-center gap-2 pr-3 pl-2 max-sm:font-stretch-90% sm:w-52">
                  <SeverityMark severity={alert.severity} />
                  <span className="sr-only">{alert.severity}</span>
                  <span className={cn("truncate", active && "font-semibold", (alert.status === "resolved" || alert.status === "false_positive") && "text-muted-foreground")}>{vesselLabel(alert.vessel)}</span>
                  {showAgency ? (
                    <AgencyTag code={alert.agencyCode} className="ml-auto text-xs max-sm:hidden" />
                  ) : (
                    alert.wppZone && <span className="ml-auto text-jurisdiction text-xs tabular-nums max-sm:hidden">{alert.wppZone.replace("WPP-", "")}</span>
                  )}
                </span>
                <span className="relative mr-4 h-full flex-1" aria-hidden="true">
                  <span
                    className={cn("absolute top-1/2 h-2 -translate-y-1/2 rounded-full transition-[height] duration-180", lifted && "h-3", BAR_CLASS[alert.severity], active ? "opacity-75" : "opacity-45")}
                    style={{ left: at(started), right: `calc(100% - ${at(created)})` }}
                  />
                  {/* Penanda yang sama dengan marker di peta: cincin saat terpilih, terangkat saat disentuh. */}
                  <span
                    className={cn("absolute top-1/2 grid -translate-x-1/2 -translate-y-1/2 place-items-center transition-[scale] duration-180 ease-(--ease-out-expo)", lifted && "scale-120")}
                    style={{ left: at(created) }}
                  >
                    {active && <span className="absolute size-5.5 rounded-full border-2 border-primary-ink" />}
                    <SeverityMark severity={alert.severity} className={active ? "size-3" : "size-3.5"} />
                  </span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>

      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-4 left-40 sm:left-52">
        <div className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-primary-ink" style={{ left: at(time ?? now) }}>
          <span className="absolute -top-1 left-1/2 h-3 w-4 -translate-x-1/2 rounded-sm bg-primary-ink" />
        </div>
      </div>
    </div>
  )
}
