"use client"

import { useState, useTransition, type ReactNode } from "react"
import { FunnelX, ListFilter, Search, X } from "lucide-react"
import { parseAsString, useQueryStates } from "nuqs"
import {
  AGENCY_CODES,
  ALERT_STATUSES,
  RULE_LABELS,
  RULE_TYPES,
  SEARCH_SINCE_VALUES,
  SEVERITIES,
  WPP_ZONE_IDS,
  type SearchFilter,
  type SearchSince,
} from "@siren/shared/constants"
import { FilterSelect, SEVERITY_LABELS, STATUS_LABELS } from "@/components/shared"
import { Button } from "@/components/ui/button"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { cn } from "@/lib/utils"
import { queueFilterParsers } from "./queue-params"

const SINCE_LABELS: Record<SearchSince, string> = { "24h": "24 jam terakhir", "7d": "7 hari terakhir", "30d": "30 hari terakhir" }

/** Filter antrean; hasilnya (children) diredupkan selama filter baru dimuat. */
export function QueueFilters({ children }: { children: ReactNode }) {
  const [pending, startTransition] = useTransition()
  const [filters, setParams] = useQueryStates({ ...queueFilterParsers, cursor: parseAsString }, { shallow: false, startTransition })
  const [open, setOpen] = useState(false)
  const [text, setText] = useState(filters.vesselQuery ?? "")
  // URL bisa berubah dari luar kotak ini (hapus filter, tombol kembali, pencarian).
  const [appliedQuery, setAppliedQuery] = useState(filters.vesselQuery)
  if (appliedQuery !== filters.vesselQuery) {
    setAppliedQuery(filters.vesselQuery)
    setText(filters.vesselQuery ?? "")
  }

  // Filter berubah berarti kembali ke halaman pertama.
  const apply = (next: Partial<SearchFilter>) => void setParams({ ...next, cursor: null })
  const applyQuery = () => {
    const vesselQuery = text.trim() || null
    if (vesselQuery !== filters.vesselQuery) apply({ vesselQuery })
  }

  const active = [
    { key: "vesselQuery", label: filters.vesselQuery && `"${filters.vesselQuery}"` },
    { key: "severity", label: filters.severity && SEVERITY_LABELS[filters.severity] },
    { key: "status", label: filters.status && STATUS_LABELS[filters.status] },
    { key: "ruleType", label: filters.ruleType && RULE_LABELS[filters.ruleType] },
    { key: "agencyCode", label: filters.agencyCode?.replace("_", " ") },
    { key: "wppZone", label: filters.wppZone },
    { key: "since", label: filters.since && SINCE_LABELS[filters.since] },
  ].filter((f) => f.label)

  return (
    <>
      <div role="search" aria-label="Filter alert" className="mb-4 flex flex-wrap items-center gap-2">
        <form
          className="min-w-0 flex-1 md:w-56 md:flex-none"
          onSubmit={(event) => {
            event.preventDefault()
            applyQuery()
          }}
        >
          <InputGroup>
            <InputGroupAddon><Search aria-hidden="true" /></InputGroupAddon>
            <InputGroupInput type="search" aria-label="Nama kapal atau MMSI" placeholder="Nama kapal atau MMSI" value={text} onChange={(event) => setText(event.target.value)} onBlur={applyQuery} />
          </InputGroup>
        </form>
        <Button variant="outline" className="md:hidden" aria-expanded={open} aria-controls="queue-filters" onClick={() => setOpen((o) => !o)}>
          <ListFilter aria-hidden="true" />
          Filter
        </Button>
        <div id="queue-filters" className={cn("grid w-full grid-cols-2 gap-2 md:contents", !open && "max-md:hidden")}>
          <FilterSelect
            label="Severity"
            allLabel="Semua severity"
            value={filters.severity}
            options={SEVERITIES.map((value) => ({ value, label: SEVERITY_LABELS[value] }))}
            onChange={(severity) => apply({ severity })}
          />
          <FilterSelect
            label="Status"
            allLabel="Semua status"
            value={filters.status}
            options={ALERT_STATUSES.map((value) => ({ value, label: STATUS_LABELS[value] }))}
            onChange={(status) => apply({ status })}
          />
          <FilterSelect
            label="Pelanggaran"
            allLabel="Semua pelanggaran"
            value={filters.ruleType}
            options={RULE_TYPES.map((value) => ({ value, label: RULE_LABELS[value] }))}
            onChange={(ruleType) => apply({ ruleType })}
          />
          <FilterSelect
            label="Agency"
            allLabel="Semua agency"
            value={filters.agencyCode}
            options={AGENCY_CODES.map((value) => ({ value, label: value.replace("_", " ") }))}
            onChange={(agencyCode) => apply({ agencyCode })}
          />
          <FilterSelect
            label="Zona"
            allLabel="Semua zona"
            value={filters.wppZone}
            options={WPP_ZONE_IDS.map((value) => ({ value, label: value }))}
            onChange={(wppZone) => apply({ wppZone })}
          />
          <FilterSelect
            label="Periode"
            allLabel="Semua waktu"
            value={filters.since}
            options={SEARCH_SINCE_VALUES.map((value) => ({ value, label: SINCE_LABELS[value] }))}
            onChange={(since) => apply({ since })}
          />
        </div>
        {active.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 max-md:w-full">
            {/* Di layar lebar pilihan aktif sudah terbaca pada select-nya. */}
            {active.map(({ key, label }) => (
              <Button key={key} variant="secondary" size="sm" className="md:hidden" aria-label={`Hapus filter ${label}`} onClick={() => apply({ [key]: null })}>
                <span className="max-w-48 truncate">{label}</span>
                <X aria-hidden="true" />
              </Button>
            ))}
            <Button variant="ghost" className="max-md:h-8" onClick={() => void setParams(null)}>
              <FunnelX aria-hidden="true" />
              {active.length === 1 ? "Hapus filter" : `Hapus ${active.length} filter`}
            </Button>
          </div>
        )}
      </div>
      <div aria-busy={pending} className={cn("transition-opacity duration-200", pending && "opacity-50")}>{children}</div>
    </>
  )
}
