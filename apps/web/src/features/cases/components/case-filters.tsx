"use client"

import { useTransition } from "react"
import { FunnelX } from "lucide-react"
import { parseAsStringLiteral, useQueryStates } from "nuqs"
import { AGENCY_CODES, CASE_STATUSES } from "@siren/shared/constants"
import { FilterSelect, STATUS_LABELS } from "@/components/shared"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

/** Filter status dan agency di URL. Cakupan `?scope=` diatur menu di bar atas. */
export function CaseFilters() {
  const [pending, startTransition] = useTransition()
  const [{ status, agencyCode }, setFilters] = useQueryStates(
    { status: parseAsStringLiteral(CASE_STATUSES), agencyCode: parseAsStringLiteral(AGENCY_CODES) },
    { shallow: false, startTransition },
  )
  return (
    <div className="mb-4 flex flex-wrap items-center gap-2">
      <FilterSelect
        label="Filter status"
        allLabel="Semua status"
        value={status}
        options={CASE_STATUSES.map((value) => ({ value, label: STATUS_LABELS[value] }))}
        onChange={(next) => void setFilters({ status: next })}
      />
      <FilterSelect
        label="Filter agency"
        allLabel="Semua agency"
        value={agencyCode}
        options={AGENCY_CODES.map((value) => ({ value, label: value.replace("_", " ") }))}
        onChange={(next) => void setFilters({ agencyCode: next })}
      />
      {(status || agencyCode) && (
        <Button variant="ghost" onClick={() => void setFilters({ status: null, agencyCode: null })}>
          <FunnelX aria-hidden="true" />
          Hapus filter
        </Button>
      )}
      {pending && <Spinner className="size-4 text-muted-foreground" aria-label="Memuat hasil filter" />}
    </div>
  )
}
