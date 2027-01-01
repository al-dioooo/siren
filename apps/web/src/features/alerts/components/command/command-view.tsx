"use client"

import dynamic from "next/dynamic"
import Link from "next/link"
import { useEffect, useEffectEvent, useRef, useState } from "react"
import { ArrowUpRight, CalendarRange, ChevronLeft, ChevronRight, FunnelX, Pause, Play, SearchX, SkipForward, Waves, X } from "lucide-react"
import { parseAsBoolean, parseAsString, parseAsStringLiteral, useQueryStates } from "nuqs"
import {
  MAP_DEFAULT_TIME_RANGE,
  MAP_TIME_RANGES,
  MAP_TIME_RANGE_LABELS,
  RULE_LABELS,
  RULE_TYPES,
  SEVERITIES,
  type MapTimeRange,
  type Severity,
} from "@siren/shared/constants"
import { DEFAULT_LAYERS } from "@/components/map/theme"
import type { MapCamera } from "@/components/map/siren-map"
import { EmptyState, FilterSelect, Scramble, SEVERITY_LABELS, SeverityLabel, SeverityMark, STATUS_LABELS, StatusBadge, Timeline } from "@/components/shared"
import { Button } from "@/components/ui/button"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { Skeleton } from "@/components/ui/skeleton"
import { formatPosition, vesselLabel } from "@/lib/format"
import { ALERT_SELECT_EVENT } from "@/lib/realtime-events"
import { formatAge, formatClock, formatDay } from "@/lib/relative-time"
import { useMediaQuery } from "@/lib/use-media-query"
import type { AlertDetail, AlertSummary, AlertViewer } from "../../alert-types"
import { describeFinding, startLabel } from "../../finding"
import { useAlertDetail } from "../../hooks/use-command-data"
import { replayRange } from "../../replay"
import { AlertActions } from "../alert-actions"
import { LayerMenu } from "./layer-menu"
import { TimeDeck } from "./time-deck"

const CommandMap = dynamic(() => import("./command-map"), { ssr: false, loading: () => <Skeleton className="absolute inset-0 rounded-none" /> })

/** Lapisan peta di URL, supaya tautan membuka peta yang sama. */
const LAYER_PARSERS = {
  wpp: parseAsBoolean.withDefault(DEFAULT_LAYERS.wpp),
  eez: parseAsBoolean.withDefault(DEFAULT_LAYERS.eez),
  mpa: parseAsBoolean.withDefault(DEFAULT_LAYERS.mpa),
  vessels: parseAsBoolean.withDefault(DEFAULT_LAYERS.vessels),
  heatmap: parseAsBoolean.withDefault(DEFAULT_LAYERS.heatmap),
  tracks: parseAsBoolean.withDefault(DEFAULT_LAYERS.tracks),
}

const REPLAY_MS = 6_000
const FOCUS_ZOOM = 5.8
const DESKTOP_PADDING = { top: 70, bottom: 30, left: 40, right: 432 }
const MOBILE_PADDING = { top: 60, bottom: 24, left: 16, right: 16 }

export interface CommandStats {
  activeAlerts: number
  vesselsTracked: number
  darkVessels: number
  openCases: number
}

const count = new Intl.NumberFormat("id-ID")

/** Command: peta, sumbu waktu, dan satu alert terpilih. */
export function CommandView({
  alerts,
  truncated,
  stats,
  now,
  viewer,
}: {
  alerts: AlertSummary[]
  /** Masih ada alert di luar batas satu muatan. */
  truncated: boolean
  stats: CommandStats | null
  /** Waktu server saat data diambil, menjadi ujung kanan sumbu. */
  now: number
  viewer: AlertViewer
}) {
  const [params, setParams] = useQueryStates(
    {
      range: parseAsStringLiteral(MAP_TIME_RANGES).withDefault(MAP_DEFAULT_TIME_RANGE),
      scope: parseAsStringLiteral(["mine", "all"] as const).withDefault("mine"),
      ruleType: parseAsStringLiteral(RULE_TYPES),
      status: parseAsString,
      wppZone: parseAsString,
      vesselQuery: parseAsString,
      agencyCode: parseAsString,
    },
    { shallow: false },
  )
  // Severity disaring di client supaya jumlah tiap severity tetap terlihat.
  const [{ severity }, setSeverity] = useQueryStates({ severity: parseAsStringLiteral(SEVERITIES) })
  const [selectedId, setSelectedId] = useState<string | null>((alerts.find((a) => a.status === "new") ?? alerts[0])?.id ?? null)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [layers, setLayers] = useQueryStates(LAYER_PARSERS)
  const [camera, setCamera] = useState<MapCamera | null>(null)
  const [time, setTime] = useState<number | null>(null)
  const [playing, setPlaying] = useState(false)
  const wide = useMediaQuery("(min-width: 64rem)")

  const rows = severity ? alerts.filter((a) => a.severity === severity) : alerts
  const index = Math.max(0, rows.findIndex((a) => a.id === selectedId))
  const selected = rows[index] ?? null
  // Selalu terikat ke satu id: alert baru yang masuk di atas tidak boleh menggeser kartu yang sedang dikerjakan.
  if (selected && selected.id !== selectedId) setSelectedId(selected.id)
  const { detail, failed } = useAlertDetail(selected)
  const range = detail ? replayRange(detail.track, detail.eventStartAt, detail.createdAt) : null

  const select = (alert: AlertSummary) => {
    setSelectedId(alert.id)
    setPlaying(false)
    setTime(null)
    setCamera({ center: [alert.lng, alert.lat], zoom: FOCUS_ZOOM })
  }
  const step = (delta: number) => {
    const next = rows[index + delta]
    if (next) select(next)
  }
  const filterSeverity = (next: Severity | null) => {
    void setSeverity({ severity: next })
    const first = alerts.find((a) => !next || a.severity === next)
    if (first && next && selected?.severity !== next) select(first)
  }
  const nextNew = [...alerts.slice(alerts.findIndex((a) => a.id === selected?.id) + 1), ...alerts].find((a) => a.status === "new" && a.id !== selected?.id)

  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement).closest("input, textarea, [role=menu], [role=listbox], [role=dialog]")) return
    if (e.key === "j") step(1)
    if (e.key === "k") step(-1)
  })
  const onSelectRequest = useEffectEvent((e: Event) => {
    const alert = rows.find((a) => a.id === (e as CustomEvent<string>).detail)
    if (!alert) return
    e.preventDefault()
    select(alert)
  })
  useEffect(() => {
    const keys = (e: KeyboardEvent) => onKey(e)
    const requests = (e: Event) => onSelectRequest(e)
    window.addEventListener("keydown", keys)
    window.addEventListener(ALERT_SELECT_EVENT, requests)
    return () => {
      window.removeEventListener("keydown", keys)
      window.removeEventListener(ALERT_SELECT_EVENT, requests)
    }
  }, [])

  useReplay(playing, range, setTime, () => setPlaying(false))

  const filters = [
    params.status && { key: "status" as const, label: STATUS_LABELS[params.status as keyof typeof STATUS_LABELS] ?? params.status },
    params.wppZone && { key: "wppZone" as const, label: params.wppZone },
    params.agencyCode && { key: "agencyCode" as const, label: params.agencyCode.replace("_", " ") },
    params.vesselQuery && { key: "vesselQuery" as const, label: `"${params.vesselQuery}"` },
  ].filter((f) => f !== null && f !== "")

  return (
    <div className="flex flex-1 flex-col lg:h-[calc(100svh-3.5rem)] lg:flex-none">
      <h1 className="sr-only">Command</h1>

      {/* Ponsel: peta menempel di atas supaya tetap terlihat saat sumbu waktu di bawahnya digeser. */}
      <div className="max-lg:contents lg:relative lg:flex lg:min-h-0 lg:flex-1 lg:flex-col">
        <section aria-label="Peta" data-tour="map" className="isolate h-[42svh] overflow-hidden max-lg:sticky max-lg:top-14 max-lg:z-10 lg:relative lg:h-auto lg:flex-1">
          <CommandMap
            alerts={rows}
            selected={selected}
            track={detail?.track ?? null}
            time={time}
            hoveredId={hoveredId}
            onSelect={(id) => select(rows.find((a) => a.id === id)!)}
            onHover={setHoveredId}
            layers={layers}
            range={params.range}
            scope={params.scope}
            camera={camera}
            padding={wide ? DESKTOP_PADDING : MOBILE_PADDING}
          />
          <div className="solid-controls pointer-events-none absolute top-4 right-4 left-4 flex flex-wrap items-center gap-2 *:pointer-events-auto md:left-5">
            <LayerMenu layers={layers} onChange={(next) => void setLayers(next)} />
            {time !== null && (
              <p className="rounded-lg border bg-card px-3 py-1.5 font-semibold tabular-nums">
                {formatDay(time)}, {formatClock(time)} WIB
                <ReplayNote time={time} detail={detail} />
              </p>
            )}
          </div>
        </section>

        {selected && (
          <section aria-label="Alert terpilih" className="bg-card p-4 pt-3 max-lg:border-t lg:absolute lg:top-4 lg:right-5 lg:max-h-[calc(100%-2rem)] lg:w-96 lg:overflow-y-auto lg:rounded-2xl lg:border">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <span className="flex min-w-0 items-center gap-2">
                <StatusBadge status={selected.status} />
                <span className="truncate text-muted-foreground">
                  {selected.status === "new" ? `Menunggu ${formatAge(now - Date.parse(selected.createdAt))}` : selected.agencyCode?.replace("_", " ")}
                </span>
              </span>
              <span className="flex shrink-0 items-center text-muted-foreground">
                <Button variant="ghost" size="icon-sm" aria-label="Alert sebelumnya" aria-keyshortcuts="k" title="Alert sebelumnya (K)" disabled={index === 0} onClick={() => step(-1)}>
                  <ChevronLeft aria-hidden="true" />
                </Button>
                <span className="whitespace-nowrap text-xs tabular-nums" aria-live="polite">{index + 1} dari {rows.length}</span>
                <Button variant="ghost" size="icon-sm" aria-label="Alert berikutnya" aria-keyshortcuts="j" title="Alert berikutnya (J)" disabled={index >= rows.length - 1} onClick={() => step(1)}>
                  <ChevronRight aria-hidden="true" />
                </Button>
              </span>
            </div>
            <h2 className="text-balance font-semibold text-2xl leading-tight"><Scramble text={vesselLabel(selected.vessel)} /></h2>
            <p className="mt-1 flex items-center gap-2">
              <SeverityLabel severity={selected.severity} />
              <span className="truncate text-muted-foreground">{RULE_LABELS[selected.ruleType] ?? selected.ruleType}</span>
            </p>
            <SelectedBody detail={detail} failed={failed} />
            <p className="mt-3 text-muted-foreground text-xs tabular-nums max-lg:mb-4">
              {formatPosition(selected.lat, selected.lng)}, MMSI {selected.vessel.mmsi}
            </p>
            {/* Laptop pendek: temuan boleh tergulir, tindakannya selalu terlihat. */}
            <div className="bg-card lg:sticky lg:-bottom-4 lg:-mx-4 lg:-mb-4 lg:px-4 lg:py-4">
              <AlertActions
                key={selected.id}
                alert={selected}
                viewer={viewer}
                caseLink={detail?.case}
                detailLink
                next={nextNew && <Button onClick={() => select(nextNew)}>Alert baru berikutnya<ChevronRight aria-hidden="true" /></Button>}
              />
            </div>
          </section>
        )}
      </div>

      <section aria-label="Alert feed" data-tour="alert-feed" className="shrink-0 border-t bg-card px-4 pt-3 pb-3 md:px-5">
        <div data-tour="feed-filters" className="mb-2 flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            disabled={!range}
            title={detail && !range ? "Lintasan kapal ini tidak cukup untuk diputar ulang" : undefined}
            onClick={() => setPlaying((p) => !p)}
          >
            {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
            {playing ? "Jeda" : "Putar ulang"}
          </Button>
          <Button variant="ghost" disabled={time === null} onClick={() => { setPlaying(false); setTime(null) }}><SkipForward aria-hidden="true" />Ke sekarang</Button>
          <SegmentedControl role="group" aria-label="Filter severity">
            <SegmentedControlItem aria-pressed={!severity} data-pressed={severity ? undefined : ""} onClick={() => filterSeverity(null)} className="text-muted-foreground">Semua</SegmentedControlItem>
            {SEVERITIES.map((s) => {
              const total = alerts.filter((a) => a.severity === s).length
              return (
                <SegmentedControlItem
                  key={s}
                  disabled={total === 0}
                  aria-pressed={severity === s}
                  data-pressed={severity === s ? "" : undefined}
                  aria-label={`${SEVERITY_LABELS[s]}, ${total} alert`}
                  title={SEVERITY_LABELS[s]}
                  onClick={() => filterSeverity(severity === s ? null : s)}
                  className="text-muted-foreground"
                >
                  <SeverityMark severity={s} className="size-3!" />
                  <span className="tabular-nums">{total}</span>
                </SegmentedControlItem>
              )
            })}
          </SegmentedControl>
          <FilterSelect
            label="Filter pelanggaran"
            allLabel="Semua pelanggaran"
            value={params.ruleType}
            options={RULE_TYPES.map((value) => ({ value, label: RULE_LABELS[value] }))}
            onChange={(ruleType) => void setParams({ ruleType })}
          />
          {filters.map(({ key, label }) => (
            <Button key={key} variant="secondary" size="sm" aria-label={`Hapus filter ${label}`} onClick={() => void setParams({ [key]: null })}>
              {label}
              <X aria-hidden="true" />
            </Button>
          ))}
          <SegmentedControl role="group" aria-label="Rentang waktu">
            {MAP_TIME_RANGES.map((r) => (
              <SegmentedControlItem key={r} aria-pressed={params.range === r} data-pressed={params.range === r ? "" : undefined} onClick={() => void setParams({ range: r as MapTimeRange })} className="text-muted-foreground">
                {MAP_TIME_RANGE_LABELS[r]}
              </SegmentedControlItem>
            ))}
          </SegmentedControl>
          {stats && <StatsLine stats={stats} />}
        </div>

        {rows.length > 0 ? (
          <TimeDeck
            rows={rows}
            selectedId={selected?.id ?? null}
            hoveredId={hoveredId}
            range={params.range}
            now={now}
            time={time}
            showAgency={params.scope === "all"}
            onTime={(next) => {
              setPlaying(false)
              setTime(next)
            }}
            onSelect={(id) => {
              select(rows.find((a) => a.id === id)!)
              // Di ponsel kartunya ada di atas daftar ini.
              if (!wide) window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })
            }}
            onHover={setHoveredId}
          />
        ) : filters.length > 0 || params.ruleType || severity ? (
          <EmptyState
            icon={SearchX}
            title="Tidak ada alert yang cocok"
            description={`Tidak ada alert dalam ${MAP_TIME_RANGE_LABELS[params.range].toLowerCase()} terakhir untuk gabungan filter ini.`}
            action={
              <Button
                variant="outline"
                onClick={() => {
                  void setParams({ ruleType: null, status: null, wppZone: null, agencyCode: null, vesselQuery: null })
                  void setSeverity({ severity: null })
                }}
              >
                <FunnelX aria-hidden="true" />
                Hapus filter
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={Waves}
            title="Perairan terpantau tenang"
            description={`Tidak ada alert dalam ${MAP_TIME_RANGE_LABELS[params.range].toLowerCase()} terakhir.`}
            action={
              params.range === "7d" ? (
                <Button variant="outline" render={<Link href="/dashboard/alerts" />}><ArrowUpRight aria-hidden="true" />Buka semua alert</Button>
              ) : (
                <Button variant="outline" onClick={() => void setParams({ range: "7d" })}><CalendarRange aria-hidden="true" />Lihat 7 hari terakhir</Button>
              )
            }
          />
        )}
        {truncated && (
          <p className="mt-2 text-muted-foreground">
            Menampilkan {alerts.length} alert terbaru. <Link href="/dashboard/alerts" className="text-foreground underline underline-offset-4">Buka semua alert</Link>
          </p>
        )}
      </section>
    </div>
  )
}

/** Gerakkan waktu dari awal kejadian sampai alert dibuat. */
function useReplay(playing: boolean, range: { from: number; to: number } | null, onTime: (time: number) => void, onEnd: () => void) {
  const report = useEffectEvent(onTime)
  const end = useEffectEvent(onEnd)
  const from = range?.from
  const to = range?.to
  const clock = useRef(0)
  useEffect(() => {
    if (!playing || from === undefined || to === undefined) return
    let frame = 0
    clock.current = 0
    const tick = (now: number) => {
      clock.current ||= now
      const progress = Math.min(1, (now - clock.current) / REPLAY_MS)
      report(from + (to - from) * progress)
      if (progress < 1) frame = requestAnimationFrame(tick)
      else end()
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [playing, from, to])
}

function ReplayNote({ time, detail }: { time: number; detail: AlertDetail | null }) {
  if (!detail || time >= Date.parse(detail.createdAt)) return null
  const before = detail.eventStartAt !== null && time < Date.parse(detail.eventStartAt)
  const text = before ? "sebelum kejadian" : detail.ruleType === "ais_gap" ? "AIS hilang, posisi perkiraan" : "kejadian berlangsung"
  return <span className="ml-2 font-normal text-muted-foreground">{text}</span>
}

function SelectedBody({ detail, failed }: { detail: AlertDetail | null; failed: boolean }) {
  if (failed) return <p className="my-3 text-muted-foreground">Temuan tidak dapat dimuat. Buka detail untuk mencoba lagi.</p>
  if (!detail) {
    return (
      <div className="my-3 space-y-2" aria-hidden="true">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-16 w-full" />
      </div>
    )
  }
  return (
    <>
      <p className="my-3 text-[0.9375rem] leading-snug">{describeFinding(detail)}</p>
      <Timeline
        compact
        items={[
          ...(detail.eventStartAt ? [{ id: "start", time: formatClock(Date.parse(detail.eventStartAt)), label: startLabel(detail.ruleType) }] : []),
          { id: "created", time: formatClock(Date.parse(detail.createdAt)), label: "Alert dibuat" },
          detail.status === "new"
            ? { id: "now", time: "Kini", label: "Belum ada tindakan", pending: true }
            : { id: "now", time: "Kini", label: detail.case ? <span className="tabular-nums">{detail.case.caseCode}, {STATUS_LABELS[detail.status].toLowerCase()}</span> : STATUS_LABELS[detail.status] },
        ]}
      />
    </>
  )
}

function StatsLine({ stats }: { stats: CommandStats }) {
  const items = [
    [stats.activeAlerts, "alert aktif"],
    [stats.vesselsTracked, "kapal"],
    [stats.darkVessels, "dark vessel"],
    [stats.openCases, "case"],
  ] as const
  return (
    <dl className="flex items-baseline gap-4 ml-auto whitespace-nowrap text-xs max-[85rem]:hidden">
      {items.map(([value, label]) => (
        <div key={label} className="flex items-baseline gap-1.5">
          <dd className="font-semibold text-sm tabular-nums">{count.format(value)}</dd>
          <dt className="text-muted-foreground">{label}</dt>
        </div>
      ))}
    </dl>
  )
}
