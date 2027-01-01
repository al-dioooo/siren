"use client"

import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "@/components/ui/select"

export interface FilterOption<T extends string> {
  value: T
  label: string
}

/** Select filter. Kosong berarti "semua", ditulis lengkap: "Semua status". */
export function FilterSelect<T extends string>({
  label,
  allLabel,
  value,
  options,
  onChange,
}: {
  label: string
  allLabel: string
  value: T | null
  options: ReadonlyArray<FilterOption<T>>
  onChange: (value: T | null) => void
}) {
  const items: { value: T | null; label: string }[] = [{ value: null, label: allLabel }, ...options]
  return (
    <Select items={items} value={value} onValueChange={(next) => onChange(next as T | null)}>
      <SelectTrigger aria-label={label} className="w-auto min-w-36">
        <SelectValue />
      </SelectTrigger>
      <SelectPopup>
        {items.map((item) => (
          <SelectItem key={item.value ?? "all"} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectPopup>
    </Select>
  )
}
