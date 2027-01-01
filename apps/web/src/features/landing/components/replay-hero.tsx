"use client"

import Image from "next/image"
import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from "react"
import { Pause, Play } from "lucide-react"
import { SeverityMark } from "@/components/shared"
import { Button } from "@/components/ui/button"
import { formatClock } from "@/lib/relative-time"
import { cn } from "@/lib/utils"
import {
  ALERT_AT,
  CHART,
  duration,
  LAST_SIGNAL,
  NEIGHBOURS,
  positionAt,
  SCENE_MINUTES,
  sceneTime,
  SIGNAL_BACK,
  TARGET,
  trackPath,
  type SceneVessel,
} from "../replay-scene"

/** Lama putar ulang penuh. */
const PLAY_MS = 9_000
const AUTOPLAY_DELAY_MS = 1_200
/** Dengan gerak dikurangi, putar ulang melompat per selang ini. */
const REDUCED_STEP = 58
const SCRUB_STEP = 5
/** Bingkai pertama: kapal sudah gelap, ceritanya terbaca tanpa menekan apa pun. */
const OPENING_MINUTE = 480
const TICK_MINUTES = [0, 180, 360, 540, 720]
const RING_MILES = [50, 100]

const ROWS: readonly SceneVessel[] = [TARGET, ...NEIGHBOURS]
/** Bentuk critical dari SeverityMark; komponen itu <svg> sendiri dan tidak bisa diskalakan di dalam peta. */
const CRITICAL_SHAPE = "M-3-7h6l4 4v6l-4 4h-6l-4-4v-6z"

const at = (minute: number) => `${(minute / SCENE_MINUTES) * 100}%`

/** Hero: satu AIS gap yang bisa digeser dan diputar. `children` = judul dan ajakan. */
export function ReplayHero({ children }: { children: ReactNode }) {
  const [minute, setMinute] = useState(OPENING_MINUTE)
  const [playing, setPlaying] = useState(false)
  const clock = useRef(OPENING_MINUTE)
  const touched = useRef(false)

  const advance = useEffectEvent((elapsed: number, reduced: boolean) => {
    clock.current = Math.min(SCENE_MINUTES, clock.current + (elapsed / PLAY_MS) * SCENE_MINUTES)
    const ended = clock.current === SCENE_MINUTES
    setMinute(reduced && !ended ? Math.floor(clock.current / REDUCED_STEP) * REDUCED_STEP : clock.current)
    if (ended) setPlaying(false)
  })
  useEffect(() => {
    if (!playing) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let previous = 0
    let frame = requestAnimationFrame(function tick(now) {
      // Tab yang baru kembali aktif tidak boleh melompat jauh.
      if (previous) advance(Math.min(now - previous, 100), reduced)
      previous = now
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [playing])

  // Sekali saja, melanjutkan bingkai pertama, dan batal begitu pengunjung menyentuh kontrol.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const timer = setTimeout(() => {
      if (!touched.current) setPlaying(true)
    }, AUTOPLAY_DELAY_MS)
    return () => clearTimeout(timer)
  }, [])

  const toggle = () => {
    touched.current = true
    if (!playing && clock.current === SCENE_MINUTES) clock.current = 0
    setPlaying(!playing)
  }
  const seek = (next: number) => {
    touched.current = true
    clock.current = next
    setMinute(next)
    setPlaying(false)
  }

  const ended = minute === SCENE_MINUTES
  const state = describe(minute)
  return (
    <section aria-labelledby="judul" className="flex min-h-[calc(100svh-3.5rem)] flex-col">
      <div className="relative isolate flex flex-1 flex-col lg:justify-center lg:overflow-hidden">
        <div className="mx-auto w-full max-w-350 px-5 py-8 md:px-10 lg:py-12">
          <div className="lg:max-w-132">{children}</div>
        </div>
        <div className="relative min-h-60 flex-1 overflow-hidden bg-card md:min-h-96 lg:absolute lg:inset-0 lg:-z-10">
          <div className="absolute top-[calc(50%-var(--chart)*0.306)] left-[calc(50%-var(--chart)*0.572)] aspect-video w-(--chart) [--chart:48rem] md:[--chart:80rem] lg:inset-0 lg:aspect-auto lg:size-full">
            <SceneMap minute={minute} />
          </div>
        </div>
      </div>

      <div className="border-t bg-card px-5 pt-3 pb-4 md:px-10">
        <div className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-2">
          <Button size="lg" variant="secondary" onClick={toggle} className="min-w-34">
            {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
            {playing ? "Jeda" : ended || minute === 0 ? "Putar ulang" : "Lanjutkan"}
          </Button>
          <p className="flex flex-wrap items-baseline gap-x-3">
            <span className="whitespace-nowrap font-semibold text-lg tabular-nums">{formatClock(sceneTime(minute))} WIB</span>
            <span className={cn("tabular-nums", state.dark ? "text-severity-critical-ink" : "text-muted-foreground")}>{state.text}</span>
          </p>
          <p className="text-muted-foreground text-xs lg:ml-auto">Contoh. Kapal, lintasan, dan koordinatnya fiktif.</p>
        </div>
        <SceneDeck minute={minute} valueText={`${formatClock(sceneTime(minute))} WIB, ${state.text}`} onSeek={seek} />
      </div>
    </section>
  )
}

function describe(minute: number): { text: string; dark: boolean } {
  if (minute < LAST_SIGNAL) return { text: "Posisi diterima", dark: false }
  if (minute < SIGNAL_BACK) return { text: `AIS hilang ${duration(minute - LAST_SIGNAL)}, posisi perkiraan`, dark: true }
  if (minute < ALERT_AT) return { text: `Sinyal kembali setelah ${duration(SIGNAL_BACK - LAST_SIGNAL)}`, dark: false }
  return { text: "Alert dibuat: AIS Gap, Critical", dark: false }
}

function SceneMap({ minute }: { minute: number }) {
  const { x, y, heading } = positionAt(TARGET, minute)
  const dark = minute >= LAST_SIGNAL && minute < SIGNAL_BACK
  const alerted = minute >= ALERT_AT
  const caption = alerted ? "AIS Gap, Critical" : dark ? `AIS hilang ${duration(minute - LAST_SIGNAL)}` : null

  return (
    <>
      <Image src="/landing/chart.svg" alt="" fill unoptimized priority className="object-cover" />
      {/* Laut ikut meredup selama kapal tidak bersuara. */}
      <div aria-hidden="true" className={cn("absolute inset-0 bg-background transition-opacity duration-700 ease-(--ease-out-expo)", dark ? "opacity-60" : "opacity-0")} />
      <svg
        viewBox={`0 0 ${CHART.width} ${CHART.height}`}
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label="Peta contoh: KM Contoh 07 memasuki ZEE Indonesia di Laut Arafura, sinyal AIS-nya hilang, lalu muncul kembali di utara."
        className="absolute inset-0 size-full text-[1.875rem] md:text-[1.125rem] lg:text-[1rem]"
      >
        {/* Garis ZEE berhenti sebelum kolom teks. */}
        <rect y="330" width="640" height="570" className="fill-background max-lg:hidden" />
        <g className="fill-jurisdiction">
          <text x="1330" y="742" className="max-lg:hidden">ZEE Indonesia</text>
          <text x="1250" y="500" opacity=".75" className="max-lg:hidden">718</text>
        </g>
        <text x="1010" y="505" className="fill-muted-foreground max-lg:hidden" opacity=".7">Laut Arafura</text>

        {NEIGHBOURS.map((vessel) => {
          const place = positionAt(vessel, minute)
          return <path key={vessel.name} d="M0-9 5.5 8 0 4.5-5.5 8z" transform={`translate(${place.x} ${place.y}) rotate(${place.heading})`} className="fill-detection" />
        })}

        {alerted && (
          <g className="stroke-detection" fill="none">
            {RING_MILES.map((miles) => <circle key={miles} cx={x} cy={y} r={miles * CHART.unitsPerMile} strokeOpacity=".45" />)}
            <circle cx={x} cy={y} r="150" strokeWidth="2" className="origin-center animate-sonar [transform-box:fill-box]" />
          </g>
        )}

        <g fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d={trackPath(TARGET, 0, Math.min(minute, LAST_SIGNAL))} className="stroke-foreground" />
          <path d={trackPath(TARGET, LAST_SIGNAL, Math.min(minute, SIGNAL_BACK))} strokeDasharray="3 7" className="stroke-severity-critical" />
          <path d={trackPath(TARGET, SIGNAL_BACK, minute)} className="stroke-foreground" />
        </g>
        {TARGET.reports.filter((report) => report <= minute).map((report) => {
          const place = positionAt(TARGET, report)
          return <circle key={report} cx={place.x} cy={place.y} r="2.75" className="fill-foreground" />
        })}

        <g transform={`translate(${x} ${y})`}>
          <circle r="19" fill="none" strokeWidth="2.5" strokeDasharray={dark ? "6 5" : undefined} className="stroke-primary-ink" />
          {alerted ? (
            <path d={CRITICAL_SHAPE} className="fill-severity-critical" />
          ) : (
            <path d="M0-11 7 10 0 5.5-7 10z" transform={`rotate(${heading})`} opacity={dark ? 0.5 : 1} className="fill-foreground" />
          )}
          {/* Di layar kecil label ada di kiri kapal, tempat lautnya lebih lapang. */}
          {(["max-lg:hidden", "lg:hidden"] as const).map((visibility, side) => (
            <text key={visibility} textAnchor={side ? "end" : "start"} className={cn("fill-foreground stroke-background [paint-order:stroke]", visibility)} strokeWidth="5" strokeLinejoin="round">
              <tspan x={side ? -32 : 32} y={caption ? "-.15em" : ".35em"} className="font-semibold">{TARGET.name}</tspan>
              {caption && <tspan x={side ? -32 : 32} dy="1.25em" className="fill-severity-critical-ink tabular-nums">{caption}</tspan>}
            </text>
          ))}
        </g>
      </svg>
    </>
  )
}

/** Sumbu waktu seperti di Command. Tiap garis tegak = satu posisi AIS yang diterima. */
function SceneDeck({ minute, valueText, onSeek }: { minute: number; valueText: string; onSeek: (minute: number) => void }) {
  return (
    <div className="relative">
      <div className="mr-2 ml-28 h-6 text-muted-foreground text-xs sm:ml-36">
        <div className="relative h-full">
          {TICK_MINUTES.map((tick, i) => (
            <span key={tick} className={cn("absolute top-0.5 whitespace-nowrap tabular-nums", i > 0 && "-translate-x-1/2", i % 2 === 1 && "max-sm:hidden")} style={{ left: at(tick) }}>
              {formatClock(sceneTime(tick))}
            </span>
          ))}
        </div>
      </div>

      <ul>
        {ROWS.map((vessel) => {
          const target = vessel === TARGET
          return (
            <li key={vessel.name} className={cn("flex h-7 items-center rounded-md", target && "bg-secondary")}>
              <span className={cn("w-28 shrink-0 truncate pl-2 sm:w-36", target ? "font-semibold" : "text-muted-foreground")}>{vessel.name}</span>
              <span aria-hidden="true" className="relative mr-2 h-4 flex-1">
                <ReportTicks reports={vessel.reports} className="text-muted-foreground opacity-35" />
                <ReportTicks reports={vessel.reports} className={target ? "text-foreground" : "text-detection"} until={minute} />
                {target && (
                  <>
                    <span className="absolute inset-y-0 grid place-items-center overflow-hidden whitespace-nowrap rounded-sm bg-severity-critical/30 text-xs" style={{ left: at(LAST_SIGNAL + 4), right: `calc(100% - ${at(SIGNAL_BACK - 4)})` }}>
                      <span><span className="max-sm:hidden">Tidak ada sinyal selama </span>{duration(SIGNAL_BACK - LAST_SIGNAL)}</span>
                    </span>
                    <span className="absolute top-1/2 grid -translate-x-1/2 -translate-y-1/2" style={{ left: at(ALERT_AT) }}>
                      <SeverityMark severity="critical" className="size-4" />
                    </span>
                  </>
                )}
              </span>
            </li>
          )
        })}
      </ul>

      <div className="absolute inset-y-0 right-2 left-28 sm:left-36">
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-primary-ink" style={{ left: at(minute) }}>
          <span className="absolute -top-0.5 left-1/2 h-5 w-6 -translate-x-1/2 rounded-md bg-primary-ink pointer-coarse:w-8" />
        </div>
        <input
          type="range"
          aria-label="Waktu putar ulang"
          aria-valuetext={valueText}
          min={0}
          max={SCENE_MINUTES}
          step={SCRUB_STEP}
          value={Math.round(minute / SCRUB_STEP) * SCRUB_STEP}
          onChange={(event) => onSeek(Number(event.target.value))}
          className="scrub absolute inset-0 size-full touch-pan-y rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>
    </div>
  )
}

/** Satu path untuk semua garis; `until` memotongnya di playhead. */
function ReportTicks({ reports, until, className }: { reports: readonly number[]; until?: number; className: string }) {
  return (
    <svg
      viewBox={`0 0 ${SCENE_MINUTES} 1`}
      preserveAspectRatio="none"
      fill="none"
      stroke="currentColor"
      className={cn("absolute inset-0 size-full", className)}
      style={until === undefined ? undefined : { clipPath: `inset(0 calc(100% - ${at(until)}) 0 0)` }}
    >
      <path d={reports.map((report) => `M${report} 0V1`).join("")} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}
