"use client"

import { useEffect, useState } from "react"
import type { AlertStatus, MapTimeRange, Severity } from "@siren/shared/constants"
import { RT_ALERT_EVENT, type RtAlertDetail } from "@/lib/realtime-events"
import type { TimedTrack } from "@/components/map/track"
import type { AlertDetail } from "../alert-types"

/** Posisi baru (mis. dari konsol uji) tampil tanpa muat ulang. */
const FLEET_POLL_MS = 60_000
/** Dua cincin: 1400 ms, yang kedua mulai 350 ms kemudian. */
const PING_MS = 1_800

export interface FleetVessel {
  vesselId: string
  mmsi: string
  name: string | null
  flag: string | null
  severity: Severity | null
  cog: number | null
}

export type Fleet = GeoJSON.FeatureCollection<GeoJSON.Point, FleetVessel>

/** Posisi terakhir tiap kapal dalam rentang waktu. */
export function useFleet(range: MapTimeRange, scope: "mine" | "all"): Fleet | null {
  const [fleet, setFleet] = useState<Fleet | null>(null)
  useEffect(() => {
    let cancelled = false
    const load = async () => {
      // Gagal = pertahankan posisi lama; poll berikutnya mencoba lagi.
      const data = await fetch(`/api/v1/map/vessels?${new URLSearchParams({ since: range, scope })}`)
        .then((res) => (res.ok ? (res.json() as Promise<Fleet>) : null))
        .catch(() => null)
      if (!cancelled && data) setFleet(data)
    }
    void load()
    const interval = setInterval(load, FLEET_POLL_MS)
    return () => {
      cancelled = true
      clearInterval(interval)
    }
  }, [range, scope])
  return fleet
}

/** Lintasan kapal yang diklik di peta, sepanjang rentang waktu yang dipilih. */
export function useVesselTrack(vesselId: string | null, range: MapTimeRange): TimedTrack | null {
  const [loaded, setLoaded] = useState<{ key: string; track: TimedTrack } | null>(null)
  const key = vesselId && `${vesselId}:${range}`
  useEffect(() => {
    if (!vesselId || !key) return
    let cancelled = false
    // Gagal = popup tetap tampil tanpa lintasan; profil kapal punya lintasan lengkapnya.
    fetch(`/api/v1/vessels/${encodeURIComponent(vesselId)}/track?since=${range}`)
      .then((res) => (res.ok ? (res.json() as Promise<TimedTrack>) : null))
      .catch(() => null)
      .then((track) => {
        if (!cancelled && track) setLoaded({ key, track })
      })
    return () => {
      cancelled = true
    }
  }, [vesselId, range, key])
  return loaded && loaded.key === key ? loaded.track : null
}

/** Detail alert terpilih, di-cache per id dan status supaya bolak-balik tidak memuat ulang. */
export function useAlertDetail(alert: { id: string; status: AlertStatus } | null): { detail: AlertDetail | null; failed: boolean } {
  const [cache, setCache] = useState<Record<string, AlertDetail | "failed">>({})
  const key = alert ? `${alert.id}:${alert.status}` : null
  const known = key !== null && key in cache
  useEffect(() => {
    if (!alert || !key || known) return
    let cancelled = false
    fetch(`/api/v1/alerts/${encodeURIComponent(alert.id)}`)
      .then((res) => (res.ok ? (res.json() as Promise<AlertDetail>) : null))
      .catch(() => null)
      .then((detail) => {
        if (!cancelled) setCache((current) => ({ ...current, [key]: detail ?? "failed" }))
      })
    return () => {
      cancelled = true
    }
  }, [alert, key, known])
  const entry = key ? cache[key] : undefined
  return { detail: entry && entry !== "failed" ? entry : null, failed: entry === "failed" }
}

/** Ping sekali di koordinat alert yang baru masuk. */
export function useLivePings(): Array<RtAlertDetail & { key: number }> {
  const [pings, setPings] = useState<Array<RtAlertDetail & { key: number }>>([])
  useEffect(() => {
    const timers = new Set<ReturnType<typeof setTimeout>>()
    const onAlert = (event: Event) => {
      const ping = { ...(event as CustomEvent<RtAlertDetail>).detail, key: performance.now() }
      setPings((current) => [...current, ping])
      const timer = setTimeout(() => {
        timers.delete(timer)
        setPings((current) => current.filter((p) => p.key !== ping.key))
      }, PING_MS)
      timers.add(timer)
    }
    window.addEventListener(RT_ALERT_EVENT, onAlert)
    return () => {
      window.removeEventListener(RT_ALERT_EVENT, onAlert)
      timers.forEach(clearTimeout)
    }
  }, [])
  return pings
}
