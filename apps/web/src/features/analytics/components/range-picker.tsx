"use client"

import { FunnelX } from "lucide-react"
import { debounce, parseAsString, parseAsStringLiteral, useQueryStates } from "nuqs"
import { useTransition } from "react"
import { AGENCY_CODES } from "@siren/shared/constants"
import { FilterSelect } from "@/components/shared"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { Spinner } from "@/components/ui/spinner"
import { addDays, countDays } from "../summary"

const PRESET_DAYS = [7, 30, 90] as const
const AGENCY_OPTIONS = AGENCY_CODES.map((value) => ({ value, label: value.replace("_", " ") }))
/** Mengetik tahun memicu perubahan per angka; tunggu sampai selesai sebelum memuat ulang. */
const TYPING_MS = 400

/** Rentang tanggal dan agency, tersimpan di URL. */
export function RangePicker({
  range,
  today,
}: {
  /** Rentang yang dipakai API bila URL kosong. */
  range: { from: string; to: string }
  /** Hari ini menurut server, dalam UTC seperti datanya. */
  today: string
}) {
  const [pending, startTransition] = useTransition()
  const [params, setParams] = useQueryStates(
    { from: parseAsString, to: parseAsString, agency: parseAsStringLiteral(AGENCY_CODES) },
    { shallow: false, startTransition },
  )
  const from = params.from ?? range.from
  const to = params.to ?? range.to
  const days = to === today ? countDays(from, to) : null
  const active = params.from !== null || params.to !== null || params.agency !== null

  // Input tanggal melaporkan kosong selama satu bagiannya dihapus. Itu belum berarti filter dilepas.
  const changeDate = (key: "from" | "to", value: string) => {
    if (value) void setParams({ [key]: value }, { limitUrlUpdates: debounce(TYPING_MS) })
  }

  return (
    <div role="group" aria-label="Filter statistik" className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-2">
      <SegmentedControl role="group" aria-label="Rentang cepat">
        {PRESET_DAYS.map((preset) => (
          <SegmentedControlItem
            key={preset}
            aria-pressed={days === preset}
            data-pressed={days === preset ? "" : undefined}
            onClick={() => void setParams({ from: addDays(today, 1 - preset), to: today })}
            className="text-muted-foreground"
          >
            {preset} hari
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
      <label className="flex items-center gap-2">
        <span className="text-muted-foreground max-sm:w-12">Dari</span>
        <Input
          type="date"
          className="w-40"
          value={from}
          max={to}
          onChange={(e) => changeDate("from", e.target.value)}
        />
      </label>
      <label className="flex items-center gap-2">
        <span className="text-muted-foreground max-sm:w-12">Sampai</span>
        <Input
          type="date"
          className="w-40"
          value={to}
          min={from}
          max={today}
          onChange={(e) => changeDate("to", e.target.value)}
        />
      </label>
      <FilterSelect label="Filter agency" allLabel="Semua agency" value={params.agency} options={AGENCY_OPTIONS} onChange={(agency) => void setParams({ agency })} />
      {active && (
        <Button variant="ghost" onClick={() => void setParams({ from: null, to: null, agency: null })}>
          <FunnelX aria-hidden="true" />
          Hapus filter
        </Button>
      )}
      {pending && <Spinner aria-label="Memuat statistik" className="size-4 text-muted-foreground" />}
    </div>
  )
}
