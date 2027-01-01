"use client"

import { Download, FunnelX, Search } from "lucide-react"
import { debounce, parseAsString, useQueryStates } from "nuqs"
import { useTransition } from "react"
import { FilterSelect } from "@/components/shared"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Spinner } from "@/components/ui/spinner"
import { ACTION_LABELS, AUDIT_FILTERS } from "../audit-log"

const ACTION_OPTIONS = Object.entries(ACTION_LABELS).map(([value, label]) => ({ value, label }))
const TYPING_MS = 400

/** Filter audit di URL. Export CSV memakai filter yang sama. */
export function AuditFilters() {
  const [pending, startTransition] = useTransition()
  const [filters, setFilters] = useQueryStates(
    { action: parseAsString, actor: parseAsString, from: parseAsString, to: parseAsString, cursor: parseAsString },
    { shallow: false, startTransition },
  )

  const csv = new URLSearchParams({ format: "csv" })
  for (const key of AUDIT_FILTERS) {
    const value = filters[key]?.trim()
    if (value) csv.set(key, value)
  }
  const active = AUDIT_FILTERS.some((key) => filters[key])

  // Cursor milik hasil lama, jadi setiap perubahan filter kembali ke halaman pertama.
  const typed = (key: "actor" | "from" | "to", value: string) =>
    void setFilters({ [key]: value || null, cursor: null }, { limitUrlUpdates: debounce(TYPING_MS) })

  return (
    <div role="group" aria-label="Filter audit" className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-2">
      <InputGroup className="w-full sm:w-60">
        <InputGroupAddon>
          <Search aria-hidden="true" />
        </InputGroupAddon>
        <InputGroupInput
          type="search"
          aria-label="Cari pelaku"
          placeholder="Nama atau email pelaku"
          value={filters.actor ?? ""}
          onChange={(e) => typed("actor", e.target.value)}
        />
      </InputGroup>
      <FilterSelect label="Filter aksi" allLabel="Semua aksi" value={filters.action} options={ACTION_OPTIONS} onChange={(action) => void setFilters({ action, cursor: null })} />
      <label className="flex items-center gap-2">
        <span className="text-muted-foreground max-sm:w-12">Dari</span>
        <Input type="date" className="w-40 max-sm:w-38" value={filters.from ?? ""} max={filters.to ?? undefined} onChange={(e) => typed("from", e.target.value)} />
      </label>
      <label className="flex items-center gap-2">
        <span className="text-muted-foreground max-sm:w-12">Sampai</span>
        <Input type="date" className="w-40 max-sm:w-38" value={filters.to ?? ""} min={filters.from ?? undefined} onChange={(e) => typed("to", e.target.value)} />
      </label>
      {active && (
        <Button variant="ghost" onClick={() => void setFilters({ action: null, actor: null, from: null, to: null, cursor: null })}>
          <FunnelX aria-hidden="true" />
          Hapus filter
        </Button>
      )}
      {pending && <Spinner aria-label="Memuat audit" className="size-4 text-muted-foreground" />}
      <Button variant="outline" className="sm:ml-auto" render={<a href={`/api/v1/audit?${csv}`} download />}>
        <Download aria-hidden="true" />
        Export CSV
      </Button>
    </div>
  )
}
